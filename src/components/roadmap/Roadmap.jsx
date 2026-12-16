import { useEffect, useState, useMemo } from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  Home,
  Search,
  Map,
  ArrowRight,
  RefreshCw,
  X
} from "lucide-react";

import { getCareerRoadmaps } from "../../services/roadmapService";
import Pagination from "../common/Pagination";

import "./Roadmap.css";

const STOP_WORDS = new Set([
  "of",
  "in",
  "and",
  "the",
  "for",
  "to",
  "with",
  "bachelor",
  "master",
  "diploma",
  "arts",
  "science",
  "degree",
  "program",
  "roadmap",
  "ba",
  "bsc",
  "btech",
  "be",
  "bcom",
  "ma",
  "msc",
  "mba"
]);

const extractKeywords = (text = "") =>
  text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));

const PAGE_SIZE = 9;

const Roadmap = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [roadmaps, setRoadmaps] = useState([]);
  const [search, setSearch] = useState(initialSearch);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadRoadmaps = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getCareerRoadmaps();
        if (isMounted) {
          const list = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];
          setRoadmaps(list);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.message || "Failed to load career roadmaps.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadRoadmaps();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const filteredRoadmaps = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return roadmaps;

    const buildSearchableText = (item) =>
      [
        item.title,
        item.roadmapName,
        item.careerName,
        item.description,
        item.shortDescription,
        ...(Array.isArray(item.requiredSkills) ? item.requiredSkills : []),
        ...(Array.isArray(item.recommendedCourses) ? item.recommendedCourses : [])
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    const exactMatches = roadmaps.filter((item) =>
      buildSearchableText(item).includes(term)
    );
    if (exactMatches.length > 0) return exactMatches;

    const keywords = extractKeywords(term);
    if (keywords.length === 0) return [];

    return roadmaps
      .map((item) => {
        const text = buildSearchableText(item);
        const hits = keywords.reduce(
          (count, kw) => (text.includes(kw) ? count + 1 : count),
          0
        );
        return { item, hits };
      })
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .map((entry) => entry.item);
  }, [roadmaps, search]);

  const paginatedRoadmaps = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredRoadmaps.slice(start, start + PAGE_SIZE);
  }, [filteredRoadmaps, currentPage]);

  return (
    <main className="roadmap-page-container">
      {/* ================= NAVIGATION BAR ================= */}
      <div className="roadmap-top-nav">
        <button type="button" className="roadmap-nav-btn" onClick={handleBack}>
          <ArrowLeft size={17} />
          <span>Back</span>
        </button>

        <span className="roadmap-nav-divider">/</span>

        <button
          type="button"
          className="roadmap-nav-btn home-link"
          onClick={() => navigate("/")}
        >
          <Home size={16} />
          <span>Home</span>
        </button>

        <span className="roadmap-nav-divider">/</span>

        <button
          type="button"
          className="roadmap-nav-btn"
          onClick={() => navigate("/departments")}
        >
          <span>All Departments</span>
        </button>
      </div>

      {/* ================= ROADMAP LIST ================= */}
      <section className="roadmap-catalog-section">
        <div className="catalog-header" style={{ flexWrap: "wrap", gap: "16px" }}>
          <div>
            <span className="catalog-tag">EXPLORE</span>
            <h2>Popular Career Roadmaps</h2>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap"
            }}
          >
            <div
              className="roadmap-search-bar"
              style={{
                margin: 0,
                width: "min(320px, 100%)",
                padding: "8px 14px"
              }}
            >
              <Search size={18} />
              <input
                type="text"
                placeholder="Search career roadmaps..."
                value={search}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearch(next);
                  setCurrentPage(1);
                  if (!next.trim() && searchParams.has("search")) {
                    setSearchParams({});
                  }
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                    if (searchParams.has("search")) setSearchParams({});
                  }}
                  aria-label="Clear search"
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#64748b",
                    display: "flex",
                    alignItems: "center"
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <span className="catalog-count">
              {filteredRoadmaps.length} roadmaps
            </span>
          </div>
        </div>

        {loading ? (
          <div className="roadmap-loading-state">
            <RefreshCw className="spin" size={26} />
            <span>Loading career roadmaps...</span>
          </div>
        ) : error ? (
          <div className="roadmap-error-state">
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : filteredRoadmaps.length === 0 ? (
          <div className="roadmap-empty-state">
            <p>No roadmaps match your search.</p>
            {search && (
              <button
                type="button"
                className="roadmap-action-btn"
                style={{ marginTop: "12px", width: "auto" }}
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                  if (searchParams.has("search")) setSearchParams({});
                }}
              >
                Show All Roadmaps
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="roadmap-cards-grid">
              {paginatedRoadmaps.map((mapItem) => {
                const title =
                  mapItem.title ||
                  mapItem.roadmapName ||
                  mapItem.careerName ||
                  "Career Roadmap";
                const desc =
                  mapItem.description ||
                  mapItem.shortDescription ||
                  "Step-by-step roadmap to become a professional.";

                return (
                  <article key={mapItem._id} className="roadmap-catalog-card">
                    <div className="roadmap-card-top">
                      <div className="roadmap-card-icon">
                        <Map size={20} />
                      </div>
                      <span className="roadmap-type-tag">Career Path</span>
                    </div>

                    <h3>{title}</h3>
                    <p>{desc}</p>

                    <div className="roadmap-card-meta">
                      <span>
                        Duration:{" "}
                        <strong>{mapItem.duration || "12-18 Months"}</strong>
                      </span>
                      <span>
                        Steps: <strong>{mapItem.steps?.length || 6} Steps</strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      className="roadmap-action-btn"
                      onClick={() => navigate(`/roadmap/${mapItem._id}`)}
                    >
                      <span>View Roadmap</span>
                      <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredRoadmaps.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </section>
    </main>
  );
};

export default Roadmap;
