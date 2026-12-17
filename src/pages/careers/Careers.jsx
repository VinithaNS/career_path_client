import { useEffect, useState, useMemo } from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Layers,
  Map,
  Sparkles,
  TrendingUp
} from "lucide-react";

import { getAllCareers } from "../../services/careerService";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./careers.css";

const PAGE_SIZE = 9;

const CARD_ACCENTS = [
  { bar: "#8b2fc9", soft: "#f5e8fb", text: "#8b2fc9" },
  { bar: "#db2777", soft: "#fce7f3", text: "#db2777" },
  { bar: "#9333ea", soft: "#f3e8ff", text: "#7e22ce" },
  { bar: "#be185d", soft: "#fce7f3", text: "#be185d" }
];

const formatCareerSalary = (career) => {
  if (career?.averageSalary) return career.averageSalary;
  const range = career?.salaryRange;
  if (typeof range === "string" && range.trim()) return range;
  if (range && typeof range === "object") {
    if (range.min !== undefined && range.max !== undefined) {
      const minLakh =
        range.min >= 100000 ? (range.min / 100000).toFixed(1) : range.min;
      const maxLakh =
        range.max >= 100000 ? (range.max / 100000).toFixed(1) : range.max;
      return `₹${minLakh} - ₹${maxLakh} LPA`;
    }
    if (range.min !== undefined) return `₹${range.min}+`;
  }
  return "Package varies by role";
};

const CareerSkeletonGrid = () => (
  <div className="careers-bento-grid" aria-busy="true">
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="career-bento-card animate-pulse"
        style={{ minHeight: 240 }}
      >
        <div className="h-5 w-24 rounded-full bg-slate-200 mb-4" />
        <div className="h-6 w-3/4 rounded bg-slate-200 mb-3" />
        <div className="h-4 w-full rounded bg-slate-200 mb-2" />
        <div className="h-4 w-2/3 rounded bg-slate-200 mb-6" />
        <div className="h-9 w-full rounded-xl bg-slate-200 mt-auto" />
      </div>
    ))}
  </div>
);

const Careers = () => {
  const navigate = useNavigate();
  const [careers, setCareers] = useState([]);
  const [selectedTag, setSelectedTag] = useState("All");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchCareers = async () => {
      try {
        setLoading(true);
        const res = await getAllCareers();
        if (isMounted) {
          const list = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
          setCareers(list);
        }
      } catch (err) {
        if (isMounted) setError(err.message || "Unable to fetch careers.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchCareers();
    return () => {
      isMounted = false;
    };
  }, []);

  const tags = useMemo(() => {
    const set = new Set();
    careers.forEach((c) => {
      const tag = c.categoryId?.name || c.industry;
      if (tag) set.add(tag);
    });
    return ["All", ...Array.from(set)];
  }, [careers]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return careers.filter((c) => {
      const catTag = c.categoryId?.name || c.industry;
      const matchesTag = selectedTag === "All" || catTag === selectedTag;
      const skillsText = Array.isArray(c.requiredSkills)
        ? c.requiredSkills.join(" ")
        : "";
      const rolesText = Array.isArray(c.jobRoles) ? c.jobRoles.join(" ") : "";
      const matchesSearch =
        !term ||
        (c.careerName || "").toLowerCase().includes(term) ||
        (c.careerCode || "").toLowerCase().includes(term) ||
        (c.shortDescription || c.description || "").toLowerCase().includes(term) ||
        skillsText.toLowerCase().includes(term) ||
        rolesText.toLowerCase().includes(term);
      return matchesTag && matchesSearch;
    });
  }, [careers, selectedTag, search]);

  const paginatedCareers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  return (
    <section className="cp-page">
      <div className="cp-container">
        {/* UNIFIED BLOSSOM HERO */}
        <header className="cp-hero-card">
          <div>
            <div className="cp-eyebrow-pill">
              <Compass size={13} />
              <span>Career Intelligence Hub</span>
            </div>
            <h1 className="cp-hero-title">
              Explore Career <span>Pathways</span>
            </h1>
            <p className="cp-hero-desc">
              Compare salary benchmarks, required skills, and direct roadmaps
              across verified careers.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Careers summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Briefcase size={20} />
              </div>
              <div>
                <strong>{careers.length}+</strong>
                <span>Career Options</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{Math.max(tags.length - 1, 0)}</strong>
                <span>Industry Domains</span>
              </div>
            </div>
          </aside>
        </header>

        {/* UNIFIED FILTER BAR */}
        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search career title, code, skill, or job role..."
          options={tags.map((tag) => ({
            value: tag,
            label: tag,
            count:
              tag === "All"
                ? careers.length
                : careers.filter(
                    (c) => (c.categoryId?.name || c.industry) === tag
                  ).length
          }))}
          activeValue={selectedTag}
          onSelectOption={(tag) => {
            setSelectedTag(tag);
            setCurrentPage(1);
          }}
          hasActiveFilters={Boolean(search.trim()) || selectedTag !== "All"}
          onReset={() => {
            setSearch("");
            setSelectedTag("All");
            setCurrentPage(1);
          }}
        />

        <div className="cp-catalog-header">
          <div>
            <span className="cp-catalog-kicker">Verified Opportunities</span>
            <h2>{selectedTag === "All" ? "All Career Pathways" : selectedTag}</h2>
          </div>
          <span className="cp-count-pill">
            {filtered.length} {filtered.length === 1 ? "career" : "careers"} available
          </span>
        </div>

        {/* Content */}
        {loading ? (
          <CareerSkeletonGrid />
        ) : error ? (
          <div className="career-empty-panel error">
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="career-empty-panel">
            <Briefcase size={32} className="text-[#8b2fc9] mb-2" />
            <h3>No matching careers found</h3>
            <p>Try another keyword or reset the domain filter.</p>
            {(search || selectedTag !== "All") && (
              <button
                type="button"
                className="cp-btn-primary"
                onClick={() => {
                  setSearch("");
                  setSelectedTag("All");
                  setCurrentPage(1);
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="careers-bento-grid">
              {paginatedCareers.map((career, idx) => {
                const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
                const skills = Array.isArray(career.requiredSkills)
                  ? career.requiredSkills
                  : [];
                const categoryName =
                  career.categoryId?.name || career.industry || "Career Track";

                return (
                  <article
                    key={career._id}
                    className="career-bento-card"
                    style={{ "--card-accent": accent.bar }}
                  >
                    <div className="career-bento-accent-strip" />

                    <div className="career-bento-top">
                      <span
                        className="career-domain-tag"
                        style={{
                          backgroundColor: accent.soft,
                          color: accent.text
                        }}
                      >
                        {categoryName}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {career.isFeatured && (
                          <span className="career-featured-star" title="Featured">
                            <Sparkles size={12} />
                            <span>Featured</span>
                          </span>
                        )}
                        <span className="career-code-tag">
                          {career.careerCode || "ROLE"}
                        </span>
                      </div>
                    </div>

                    <h2 className="career-bento-title">{career.careerName}</h2>
                    <p className="career-bento-desc">
                      {career.shortDescription ||
                        career.description ||
                        "Explore education requirements, skills, and roadmap milestones."}
                    </p>

                    {skills.length > 0 && (
                      <div className="career-skill-chips">
                        {skills.slice(0, 3).map((skill, sIdx) => (
                          <span key={sIdx} className="career-skill-chip">
                            <Award size={11} />
                            {skill}
                          </span>
                        ))}
                        {skills.length > 3 && (
                          <span className="career-skill-more">
                            +{skills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="career-bento-footer">
                      <div className="career-salary-metric">
                        <TrendingUp size={15} className="text-emerald-600" />
                        <span>{formatCareerSalary(career)}</span>
                      </div>

                      <div className="career-card-actions">
                        <button
                          type="button"
                          className="career-roadmap-mini-btn"
                          title="View Career Roadmap"
                          onClick={() =>
                            navigate(`/careers/roadmap/${career._id}`, {
                              state: { careerName: career.careerName }
                            })
                          }
                        >
                          <Map size={15} />
                        </button>
                        <button
                          type="button"
                          className="career-explore-btn"
                          onClick={() => navigate(`/careers/${career._id}`)}
                        >
                          <span>Explore</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </section>
  );
};

export default Careers;
