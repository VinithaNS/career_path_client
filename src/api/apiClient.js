import axios from "axios";

const rawApiUrl =
  import.meta.env.VITE_API_URL || "https://career-path-ok54.onrender.com/api";

export const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

const STALE_TIME_MS = 30 * 1000;
const sharedGetCache = new Map();
const sharedInFlight = new Map();

const NON_CACHEABLE_PREFIXES = [
  "/auth",
  "/students/me",
  "/student-",
  "/ai-",
  "/assessment-attempts",
  "/assessment-results",
  "/notifications",
  "/saved-careers"
];

const normalizePath = (url = "") => {
  const cleaned = String(url).split("?")[0];
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
};

const isCacheableGet = (url, config) => {
  if (config?.cache === false || config?.params?.nocache === "true") {
    return false;
  }
  const path = normalizePath(url);
  return !NON_CACHEABLE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(prefix)
  );
};

const buildCacheKey = (url, config) => {
  const path = normalizePath(url);
  const query = url.includes("?") ? url.slice(url.indexOf("?")) : "";
  const params = config?.params ? JSON.stringify(config.params) : "";
  return `${path}${query}::${params}`;
};

const invalidateResourceCache = (url) => {
  const path = normalizePath(url);
  const segment = path.split("/")[1] || "";
  if (!segment) return;
  const prefix = `/${segment}`;
  for (const key of sharedGetCache.keys()) {
    if (key.startsWith(prefix) || key.startsWith("/home-page")) {
      sharedGetCache.delete(key);
    }
  }
};

export const createApiClient = () => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000
  });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  const rawGet = instance.get.bind(instance);
  const rawPost = instance.post.bind(instance);
  const rawPut = instance.put.bind(instance);
  const rawPatch = instance.patch.bind(instance);
  const rawDelete = instance.delete.bind(instance);

  instance.get = (url, config = {}) => {
    if (!isCacheableGet(url, config)) {
      return rawGet(url, config);
    }

    const key = buildCacheKey(url, config);
    const cached = sharedGetCache.get(key);
    if (cached && Date.now() - cached.timestamp < STALE_TIME_MS) {
      return Promise.resolve(cached.response);
    }

    if (!config.signal && sharedInFlight.has(key)) {
      return sharedInFlight.get(key);
    }

    const request = rawGet(url, config)
      .then((response) => {
        sharedGetCache.set(key, {
          response,
          timestamp: Date.now()
        });
        return response;
      })
      .finally(() => {
        if (!config.signal) {
          sharedInFlight.delete(key);
        }
      });

    if (!config.signal) {
      sharedInFlight.set(key, request);
    }

    return request;
  };

  instance.post = async (url, data, config) => {
    const res = await rawPost(url, data, config);
    invalidateResourceCache(url);
    return res;
  };

  instance.put = async (url, data, config) => {
    const res = await rawPut(url, data, config);
    invalidateResourceCache(url);
    return res;
  };

  instance.patch = async (url, data, config) => {
    const res = await rawPatch(url, data, config);
    invalidateResourceCache(url);
    return res;
  };

  instance.delete = async (url, config) => {
    const res = await rawDelete(url, config);
    invalidateResourceCache(url);
    return res;
  };

  return instance;
};
