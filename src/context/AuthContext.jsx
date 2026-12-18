import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

import { loginUser, registerUser } from "../services/authService";
import { getMyStudentProfile } from "../services/studentService";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

const readStoredJson = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStoredJson("user"));
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [studentProfile, setStudentProfile] = useState(() =>
    readStoredJson("studentProfile")
  );
  const [loading, setLoading] = useState(() => {
    const hasToken = Boolean(localStorage.getItem("token"));
    const storedUser = readStoredJson("user");
    const hasProfile = Boolean(readStoredJson("studentProfile"));
    return Boolean(hasToken && storedUser?.role === "student" && !hasProfile);
  });

  const persistUser = useCallback((userData, nextToken) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", nextToken);
    setToken(nextToken);
    setUser(userData);
  }, []);

  const persistStudentProfile = useCallback((profile) => {
    if (profile) {
      localStorage.setItem("studentProfile", JSON.stringify(profile));
    } else {
      localStorage.removeItem("studentProfile");
    }
    setStudentProfile(profile);
  }, []);

  const refreshStudentProfile = useCallback(async () => {
    try {
      const response = await getMyStudentProfile();
      const profile =
        response?.studentProfile ??
        response?.data?.studentProfile ??
        (response?._id && !response?.email ? response : null);
      if (profile) {
        persistStudentProfile(profile);
        return profile;
      }
      persistStudentProfile(null);
    } catch {
      persistStudentProfile(null);
    }
    return null;
  }, [persistStudentProfile]);

  const updateLocalUser = useCallback((updatedFields) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      const currentToken = localStorage.getItem("token");
      if (currentToken && user?.role === "student") {
        await refreshStudentProfile();
      }
      if (isMounted) {
        setLoading(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
    // Run once on mount to sync student profile if logged in
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register = useCallback(async (data) => {
    const response = await registerUser(data);
    const nextUser = response?.data?.user || response?.user;
    const nextToken = response?.data?.token || response?.token;

    if (response?.success || nextUser || nextToken) {
      return {
        ...response,
        success: true,
        data: { user: nextUser, token: nextToken }
      };
    }
    return response;
  }, []);

  const login = useCallback(
    async (emailOrCredentials, maybePassword) => {
      const credentials =
        typeof emailOrCredentials === "string"
          ? { email: emailOrCredentials, password: maybePassword }
          : emailOrCredentials;

      const response = await loginUser(credentials);
      const nextToken = response?.data?.token || response?.token;
      const nextUser = response?.data?.user || response?.user;

      if (nextToken && nextUser) {
        persistUser(nextUser, nextToken);
        if (nextUser.role === "student") {
          refreshStudentProfile();
        }
        return {
          ...response,
          success: true,
          token: nextToken,
          user: nextUser,
          data: { token: nextToken, user: nextUser }
        };
      }

      return response;
    },
    [persistUser, refreshStudentProfile]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("studentProfile");
    setToken(null);
    setUser(null);
    setStudentProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        studentProfile,
        loading,
        register,
        login,
        logout,
        refreshStudentProfile,
        updateLocalUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
