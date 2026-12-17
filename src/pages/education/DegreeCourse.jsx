import { useState, useEffect, useMemo } from "react";

import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  DollarSign,
  GraduationCap,
  Layers,
  RefreshCw
} from "lucide-react";

import {
  getAllCourses,
  searchCourses
} from "../../../src/services/degreeCourseService";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./degreeCourse.css";

const PAGE_SIZE = 9;

const DegreeCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchCourses = async (query = "") => {
    try {
      setSearching(true);
      const data = query ? await searchCourses(query) : await getAllCourses();
      setCourses(data?.data || data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch degree courses.");
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    getAllCourses()
      .then((data) => {
        if (isMounted) setCourses(data?.data || data || []);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to fetch degree courses.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const counts = new Map();
    courses.forEach((c) => {
      const cat = (c.categoryName || "").trim();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return [
      { value: "All", label: "All", count: courses.length },
      ...Array.from(counts.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ value: name, label: name, count }))
    ];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (selectedCategory === "All") return courses;
    return courses.filter(
      (c) => (c.categoryName || "").trim() === selectedCategory
    );
  }, [courses, selectedCategory]);

  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCourses.slice(start, start + PAGE_SIZE);
  }, [filteredCourses, currentPage]);

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    setCurrentPage(1);
    fetchCourses(val);
  };

  if (loading && courses.length === 0) {
    return (
      <div className="cp-page">
        <div className="degree-loading-box">
          <RefreshCw size={24} className="spin" />
          <span>Loading Degree Programs...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="cp-page">
      <div className="cp-container">
        {/* UNIFIED BLOSSOM HERO */}
        <section className="cp-hero-card">
          <div>
            <span className="cp-eyebrow-pill">
              <GraduationCap size={14} /> Higher Education Explorer
            </span>
            <h1 className="cp-hero-title">
              Discover Professional <span>Undergraduate Degrees</span>
            </h1>
            <p className="cp-hero-desc">
              Explore comprehensive curriculums, entrance examinations, core
              syllabus modules, and lucrative career pathways.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Degree summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <GraduationCap size={20} />
              </div>
              <div>
                <strong>{courses.length}+</strong>
                <span>Degree Courses</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{Math.max(categoryOptions.length - 1, 0)}</strong>
                <span>Categories</span>
              </div>
            </div>
          </aside>
        </section>

        {/* UNIFIED FILTER BAR */}
        <DirectoryFilterBar
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Search by degree name or code (e.g., MBBS, CSE, BCA)..."
          searching={searching}
          options={categoryOptions}
          activeValue={selectedCategory}
          onSelectOption={(cat) => {
            setSelectedCategory(cat);
            setCurrentPage(1);
          }}
          hasActiveFilters={
            Boolean(searchTerm.trim()) || selectedCategory !== "All"
          }
          onReset={() => {
            setSearchTerm("");
            setSelectedCategory("All");
            setCurrentPage(1);
            fetchCourses("");
          }}
          maxVisibleOptions={9}
        />

        {error && <div className="degree-error-box">{error}</div>}

        <div className="cp-catalog-header">
          <div>
            <span className="cp-catalog-kicker">Accredited Degrees</span>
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

        {/* Grid Showcase */}
        {filteredCourses.length === 0 ? (
          <div className="degree-empty-box">
            <p>No degree courses found matching your search criteria.</p>
          </div>
        ) : (
          <>
            <div className="degree-grid">
              {paginatedCourses.map((course) => {
                const courseId = course._id?.$oid || course._id;
                return (
                  <div key={courseId} className="degree-card">
                    <div>
                      <div className="degree-card-top">
                        <span className="degree-code-tag">
                          {course.courseCode}
                        </span>
                        <span className="degree-type-tag">
                          {course.degreeType || "UG"}
                        </span>
                      </div>

                      <h3 className="degree-card-title">{course.courseName}</h3>

                      <p className="degree-card-desc">
                        {course.shortDescription || course.description}
                      </p>

                      <div className="degree-meta-row">
                        <div className="degree-meta-item">
                          <Clock size={15} className="text-[#8b2fc9]" />
                          <span>{course.duration || "3-4 Years"}</span>
                        </div>
                        {course.averageSalary && (
                          <div className="degree-meta-item">
                            <DollarSign size={15} className="text-emerald-600" />
                            <span className="font-semibold text-emerald-700">
                              {course.averageSalary}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="degree-card-footer">
                      <span className="text-xs text-[#5b4d66] font-medium">
                        {course.categoryName || "Degree Program"}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/degrees/${courseId}`)}
                        className="degree-explore-btn"
                      >
                        <span>View Roadmap</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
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
    </div>
  );
};

export default DegreeCourses;
