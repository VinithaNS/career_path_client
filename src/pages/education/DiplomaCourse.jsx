import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Wrench,
  RefreshCw,
  ArrowLeft,
  GraduationCap,
  Layers
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getAllDiplomas } from "../../services/educationService";
import DiplomaCard from "../../components/cards/DiplomaCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./diplomaCourse.css";

const PAGE_SIZE = 9;

const getDiplomaCategory = (diploma) =>
  diploma?.categoryName?.trim() ||
  diploma?.stream?.trim() ||
  "Engineering & Technology";

const isLateralEligible = (diploma) => {
  const scope = diploma?.lateralEntryScope;
  if (!scope) return false;
  if (typeof scope.eligibleForDirectSecondYearBE === "boolean") {
    return scope.eligibleForDirectSecondYearBE;
  }
  return Boolean(scope.isEligibleForEngineering);
};

const sortNewestFirst = (items) => {
  return [...items].sort((a, b) => {
    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (timeA !== timeB) return timeB - timeA;
    const orderA = Number(a?.displayOrder ?? 999);
    const orderB = Number(b?.displayOrder ?? 999);
    if (orderA !== orderB) return orderA - orderB;
    return String(b?._id || "").localeCompare(String(a?._id || ""));
  });
};

const DiplomaCourse = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lateralOnly, setLateralOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDiplomas = useCallback(async () => {
    const response = await getAllDiplomas();
    const rawList = Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : [];
    return sortNewestFirst(rawList);
  }, []);

  const handleRetry = async () => {
    try {
      setLoading(true);
      setError("");
      const sorted = await fetchDiplomas();
      setCourses(sorted);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load polytechnic diploma courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchDiplomas()
      .then((sorted) => {
        if (!isMounted) return;
        setCourses(sorted);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load polytechnic diploma courses."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [fetchDiplomas]);

  const categoryOptions = useMemo(() => {
    const map = new Map();
    courses.forEach((course) => {
      const name = getDiplomaCategory(course);
      const existing = map.get(name);
      if (existing) {
        existing.count += 1;
        if (!existing.code && course.categoryCode) {
          existing.code = course.categoryCode;
        }
      } else {
        map.set(name, {
          value: name,
          name,
          code: course.categoryCode || "",
          count: 1
        });
      }
    });

    return [
      { value: "All", label: "All", count: courses.length },
      ...Array.from(map.values()).map((cat) => ({
        value: cat.value,
        label: cat.code ? `${cat.code} · ${cat.name}` : cat.name,
        count: cat.count
      }))
    ];
  }, [courses]);

  const lateralCount = useMemo(
    () => courses.filter(isLateralEligible).length,
    [courses]
  );

  const filteredCourses = useMemo(() => {
    const term = search.toLowerCase().trim();
    return courses.filter((item) => {
      const itemCategory = getDiplomaCategory(item);
      const matchCategory =
        selectedCategory === "All" || itemCategory === selectedCategory;
      const matchLateral = !lateralOnly || isLateralEligible(item);
      const matchSearch =
        !term ||
        item.courseName?.toLowerCase().includes(term) ||
        item.courseCode?.toLowerCase().includes(term) ||
        item.categoryName?.toLowerCase().includes(term) ||
        item.categoryCode?.toLowerCase().includes(term) ||
        item.stream?.toLowerCase().includes(term) ||
        item.shortDescription?.toLowerCase().includes(term) ||
        item.skills?.some((skill) => skill.toLowerCase().includes(term)) ||
        item.careerOptions?.some((opt) => opt.toLowerCase().includes(term)) ||
        item.directJobRoles?.some((role) => {
          const text = typeof role === "string" ? role : role?.title || "";
          return text.toLowerCase().includes(term);
        });
      return matchCategory && matchLateral && matchSearch;
    });
  }, [courses, selectedCategory, lateralOnly, search]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedCourses = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredCourses.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredCourses, safeCurrentPage]);

  const hasActiveFilters =
    Boolean(search.trim()) || selectedCategory !== "All" || lateralOnly;

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setLateralOnly(false);
    setCurrentPage(1);
  };

  return (
    <div className="cp-page">
      <div className="cp-container">
        {/* UNIFIED BLOSSOM HERO */}
        <section className="cp-hero-card">
          <div>
            <button
              type="button"
              className="cp-back-pill"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={15} />
              <span>Back to Home</span>
            </button>

            <div className="cp-eyebrow-pill">
              <Wrench size={13} />
              <span>Post-10th Vocational &amp; Polytechnic Paths</span>
            </div>

            <h1 className="cp-hero-title">
              Polytechnic Diplomas &amp; <span>Applied Engineering</span>
            </h1>
            <p className="cp-hero-desc">
              Build hands-on industry skills in 3 years right after 10th. Launch
              into technical jobs immediately or enter directly into 2nd-year
              B.E./B.Tech via lateral entry.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Diploma summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Wrench size={20} />
              </div>
              <div>
                <strong>{courses.length}+</strong>
                <span>Diploma Programs</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{Math.max(categoryOptions.length - 1, 0)}</strong>
                <span>DOTE Categories</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <GraduationCap size={20} />
              </div>
              <div>
                <strong>{lateralCount}</strong>
                <span>2nd Yr B.E. Lateral Ready</span>
              </div>
            </div>
          </aside>
        </section>

        {/* UNIFIED FILTER BAR */}
        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search by diploma course, code (DECE-105), category (ERA), role, or skill..."
          options={categoryOptions}
          activeValue={selectedCategory}
          onSelectOption={(val) => {
            setSelectedCategory(val);
            setCurrentPage(1);
          }}
          toggles={[
            {
              key: "lateral",
              label: "2nd Yr B.E. Lateral Entry Only",
              icon: GraduationCap,
              active: lateralOnly,
              onClick: () => {
                setLateralOnly((prev) => !prev);
                setCurrentPage(1);
              }
            }
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
        />

        {/* CATALOG */}
        <section>
          <div className="cp-catalog-header">
            <div>
              <span className="cp-catalog-kicker">Curated Technical Catalog</span>
              <h2>
                {selectedCategory === "All"
                  ? "All Diploma Courses"
                  : selectedCategory}
              </h2>
            </div>

            <span className="cp-count-pill">
              {filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "program" : "programs"} available
            </span>
          </div>

          {loading ? (
            <div className="diploma-cards-grid" aria-busy="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="diploma-skeleton-card" />
              ))}
            </div>
          ) : error ? (
            <div className="diploma-state-card error">
              <h3>Unable to load diploma programs</h3>
              <p>{error}</p>
              <button
                type="button"
                className="cp-btn-primary"
                onClick={handleRetry}
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="diploma-state-card">
              <Wrench size={28} color="#8b2fc9" />
              <h3>No matching polytechnic diplomas found</h3>
              <p>
                Try clearing your keyword or selecting a different diploma
                category.
              </p>
              <button
                type="button"
                className="cp-btn-primary"
                onClick={resetFilters}
              >
                Show All Programs
              </button>
            </div>
          ) : (
            <>
              <div className="diploma-cards-grid">
                {paginatedCourses.map((diploma) => (
                  <DiplomaCard
                    key={diploma._id}
                    diploma={diploma}
                    onViewDetails={(id) => navigate(`/diploma-courses/${id}`)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={safeCurrentPage}
                totalItems={filteredCourses.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default DiplomaCourse;
