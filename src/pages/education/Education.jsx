import { useEffect, useMemo, useState } from "react";

import {
  Filter,
  GraduationCap,
  Search,
  Sparkles,
  X
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getActiveCourses } from "../../services/educationService";
import CourseCard from "../../components/cards/CourseCard";
import Pagination from "../../components/common/Pagination";

import "./education.css";

const PAGE_SIZE = 9;

const EducationSkeletonGrid = () => (
  <div className="courses-grid" aria-busy="true">
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="course-card animate-pulse"
        style={{ minHeight: 340, padding: 20 }}
      >
        <div className="h-36 w-full rounded-xl bg-slate-200 mb-4" />
        <div className="h-4 w-24 rounded bg-slate-200 mb-2" />
        <div className="h-5 w-3/4 rounded bg-slate-200 mb-3" />
        <div className="h-4 w-full rounded bg-slate-200 mb-6" />
        <div className="h-10 w-full rounded-xl bg-slate-200 mt-auto" />
      </div>
    ))}
  </div>
);

const Education = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [courseSearch, setCourseSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadCourses = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getActiveCourses();
        const courseData = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];
        if (isMounted) setCourses(courseData);
      } catch (err) {
        console.error("Education API Error:", err);
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load courses"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  const categoryEntries = useMemo(() => {
    const counts = new Map();
    courses.forEach((course) => {
      const cat = (course.categoryId?.name || course.categoryName || "").trim();
      if (cat) {
        counts.set(cat, (counts.get(cat) || 0) + 1);
      }
    });

    const sorted = Array.from(counts.entries()).sort((a, b) =>
      a[0].localeCompare(b[0])
    );
    return [{ name: "All", count: courses.length }, ...sorted.map(([name, count]) => ({ name, count }))];
  }, [courses]);

  const visibleCategories = useMemo(() => {
    const term = categorySearch.trim().toLowerCase();
    if (!term) return categoryEntries;
    return categoryEntries.filter(
      (entry) =>
        entry.name === "All" || entry.name.toLowerCase().includes(term)
    );
  }, [categoryEntries, categorySearch]);

  const filteredCourses = useMemo(() => {
    const term = courseSearch.trim().toLowerCase();
    return courses.filter((course) => {
      const catName = (course.categoryId?.name || course.categoryName || "").trim();
      const matchesCategory =
        selectedCategory === "All" || catName === selectedCategory;
      const matchesSearch =
        !term ||
        (course.courseName || "").toLowerCase().includes(term) ||
        (course.courseCode || "").toLowerCase().includes(term) ||
        (course.degreeType || "").toLowerCase().includes(term) ||
        (course.shortDescription || course.description || "")
          .toLowerCase()
          .includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [courses, selectedCategory, courseSearch]);

  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCourses.slice(start, start + PAGE_SIZE);
  }, [filteredCourses, currentPage]);

  const popularCourses = useMemo(() => {
    return courses.slice(0, 3);
  }, [courses]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleViewDetails = (courseId) => {
    navigate(`/education/${courseId}`);
  };

  return (
    <div className="education-page">
      {/* Compact Command Header */}
      <section className="education-command-hero">
        <div className="education-command-inner">
          <div className="education-command-copy">
            <span className="education-hero-badge">
              <Sparkles size={14} />
              <span>ACADEMIC &amp; DEGREE EXPLORER</span>
            </span>
            <h1>
              Discover Your Ideal <span>Professional Degree</span>
            </h1>
            <p>
              Browse accredited programs, duration, entrance exams, and career
              outcomes by specialization.
            </p>
          </div>

          <div className="education-command-controls">
            <div className="education-stat-pair">
              <div className="education-stat-box">
                <strong>{courses.length}</strong>
                <span>Programs</span>
              </div>
              <div className="education-stat-box">
                <strong>{Math.max(categoryEntries.length - 1, 0)}</strong>
                <span>Domains</span>
              </div>
            </div>

            <div className="education-search-box">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => {
                  setCourseSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search degree name, code, or stream..."
              />
              {courseSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setCourseSearch("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="education-clear-btn"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <section className="education-workspace">
        {/* Mobile Dropdown Selector */}
        <div className="education-mobile-filter">
          <label htmlFor="edu-cat-select">
            <Filter size={15} /> Specialization
          </label>
          <select
            id="edu-cat-select"
            value={selectedCategory}
            onChange={(e) => handleCategorySelect(e.target.value)}
          >
            {categoryEntries.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {entry.name} ({entry.count})
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Sticky Category Sidebar */}
        <aside className="education-sidebar">
          <div className="education-sidebar-head">
            <GraduationCap size={18} className="text-indigo-600" />
            <h3>Specializations</h3>
          </div>

          <div className="education-sidebar-search">
            <Search size={14} className="text-slate-400 shrink-0" />
            <input
              type="text"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Filter domains..."
            />
          </div>

          <div className="education-sidebar-list">
            {visibleCategories.map((entry) => (
              <button
                type="button"
                key={entry.name}
                onClick={() => handleCategorySelect(entry.name)}
                className={`education-sidebar-item ${
                  selectedCategory === entry.name ? "active" : ""
                }`}
              >
                <span className="truncate">{entry.name}</span>
                <span className="education-sidebar-count">{entry.count}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Right Course Catalog */}
        <div className="education-main-col">
          {loading ? (
            <EducationSkeletonGrid />
          ) : error ? (
            <div className="education-status error">{error}</div>
          ) : (
            <>
              {selectedCategory === "All" &&
                !courseSearch.trim() &&
                popularCourses.length > 0 && (
                  <div className="courses-section">
                    <div className="section-heading">
                      <div>
                        <span className="section-tag">RECENTLY ADDED</span>
                        <h2>Featured Programs</h2>
                      </div>
                    </div>

                    <div className="courses-grid">
                      {popularCourses.map((course) => (
                        <CourseCard
                          key={course._id}
                          course={course}
                          onViewDetails={handleViewDetails}
                        />
                      ))}
                    </div>
                  </div>
                )}

              <div className="courses-section">
                <div className="section-heading">
                  <div>
                    <span className="section-tag">CATALOG</span>
                    <h2>
                      {selectedCategory === "All"
                        ? "All Degree Programs"
                        : selectedCategory}
                    </h2>
                  </div>
                  <span className="course-count-badge">
                    {filteredCourses.length} Programs
                  </span>
                </div>

                {filteredCourses.length === 0 ? (
                  <div className="education-status">
                    No degree programs match your current filter.
                  </div>
                ) : (
                  <>
                    <div className="courses-grid">
                      {paginatedCourses.map((course) => (
                        <CourseCard
                          key={course._id}
                          course={course}
                          onViewDetails={handleViewDetails}
                        />
                      ))}
                    </div>
                    <Pagination
                      currentPage={currentPage}
                      totalItems={filteredCourses.length}
                      pageSize={PAGE_SIZE}
                      onPageChange={setCurrentPage}
                    />
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Education;
