import { useEffect, useMemo, useState } from "react";

import { GraduationCap, Layers, Sparkles } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getActiveCourses } from "../../services/educationService";
import CourseCard from "../../components/cards/CourseCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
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
        <div className="h-36 w-full rounded-xl bg-fuchsia-100/70 mb-4" />
        <div className="h-4 w-24 rounded bg-fuchsia-100/70 mb-2" />
        <div className="h-5 w-3/4 rounded bg-fuchsia-100/70 mb-3" />
        <div className="h-4 w-full rounded bg-fuchsia-100/70 mb-6" />
        <div className="h-10 w-full rounded-xl bg-fuchsia-100/70 mt-auto" />
      </div>
    ))}
  </div>
);

const Education = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [courseSearch, setCourseSearch] = useState("");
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
    return [
      { value: "All", label: "All", count: courses.length },
      ...sorted.map(([name, count]) => ({ value: name, label: name, count }))
    ];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const term = courseSearch.trim().toLowerCase();
    return courses.filter((course) => {
      const catName = (
        course.categoryId?.name ||
        course.categoryName ||
        ""
      ).trim();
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

  const hasActiveFilters =
    Boolean(courseSearch.trim()) || selectedCategory !== "All";

  return (
    <div className="cp-page">
      <div className="cp-container">
        {/* UNIFIED BLOSSOM HERO */}
        <section className="cp-hero-card">
          <div>
            <span className="cp-eyebrow-pill">
              <Sparkles size={13} />
              <span>Academic &amp; Degree Explorer</span>
            </span>
            <h1 className="cp-hero-title">
              Discover Your Ideal <span>Professional Degree</span>
            </h1>
            <p className="cp-hero-desc">
              Browse accredited programs, duration, entrance exams, and career
              outcomes by specialization.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Degree programs summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <GraduationCap size={20} />
              </div>
              <div>
                <strong>{courses.length}+</strong>
                <span>Degree Programs</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{Math.max(categoryEntries.length - 1, 0)}</strong>
                <span>Specializations</span>
              </div>
            </div>
          </aside>
        </section>

        {/* UNIFIED FILTER BAR */}
        <DirectoryFilterBar
          searchValue={courseSearch}
          onSearchChange={(val) => {
            setCourseSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search degree name, code, or stream..."
          options={categoryEntries}
          activeValue={selectedCategory}
          onSelectOption={handleCategorySelect}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setCourseSearch("");
            setSelectedCategory("All");
            setCurrentPage(1);
          }}
          maxVisibleOptions={9}
        />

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
                  <div className="cp-catalog-header">
                    <div>
                      <span className="cp-catalog-kicker">Recently Added</span>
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
              <div className="cp-catalog-header">
                <div>
                  <span className="cp-catalog-kicker">Catalog</span>
                  <h2>
                    {selectedCategory === "All"
                      ? "All Degree Programs"
                      : selectedCategory}
                  </h2>
                </div>
                <span className="cp-count-pill">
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
    </div>
  );
};

export default Education;
