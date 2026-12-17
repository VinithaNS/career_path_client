import { useEffect, useState, useMemo } from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  Compass,
  Map,
  ArrowRight,
  RefreshCw
} from "lucide-react";

import { getCareerRoadmaps } from "../../services/roadmapService";
import DirectoryFilterBar from "../common/DirectoryFilterBar";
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
    <main className="cp-page">
      <div className="cp-container">
        {/* ================= UNIFIED BLOSSOM HERO ================= */}
        <section className="cp-hero-card">
          <div>
            <button
              type="button"
              className="cp-back-pill"
              onClick={handleBack}
            >
              <ArrowLeft size={15} />
              <span>Back to Home</span>
            </button>

            <div className="cp-eyebrow-pill">
              <Map size={13} />
              <span>Step-by-Step Milestones</span>
            </div>

            <h1 className="cp-hero-title">
              Career <span>Roadmaps</span>
            </h1>
            <p className="cp-hero-desc">
              Explore structured milestone paths, skills to master, tools, and
              projects for each target profession.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Roadmaps summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Map size={20} />
              </div>
              <div>
                <strong>{roadmaps.length}+</strong>
                <span>Career Roadmaps</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Compass size={20} />
              </div>
              <div>
                <strong>{filteredRoadmaps.length}</strong>
                <span>Matching Paths</span>
              </div>
            </div>
          </aside>
        </section>

        {/* ================= UNIFIED FILTER BAR ================= */}
        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={(next) => {
            setSearch(next);
            setCurrentPage(1);
            if (!next.trim() && searchParams.has("search")) {
              setSearchParams({});
            }
          }}
          searchPlaceholder="Search career roadmaps, courses, skills, or job roles..."
          hasActiveFilters={Boolean(search.trim())}
          onReset={() => {
            setSearch("");
            setCurrentPage(1);
            if (searchParams.has("search")) setSearchParams({});
          }}
        />

        {/* ================= ROADMAP LIST ================= */}
        <section className="roadmap-catalog-section">
          <div className="cp-catalog-header">
            <div>
              <span className="cp-catalog-kicker">Explore</span>
              <h2>Popular Career Roadmaps</h2>
            </div>

            <span className="cp-count-pill">
              {filteredRoadmaps.length} roadmaps
            </span>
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
      </div>
    </main>
  );
};

export default Roadmap;
