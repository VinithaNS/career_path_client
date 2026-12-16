import { useState, useEffect, useMemo } from "react";

import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  DollarSign,
  GraduationCap,
  RefreshCw,
  Search
} from "lucide-react";

import {
  getAllCourses,
  searchCourses
} from "../../../src/services/degreeCourseService";
import Pagination from "../../components/common/Pagination";

import "./degreeCourse.css";

const PAGE_SIZE = 9;

const DegreeCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchCourses = async (query = "") => {
    try {
      setLoading(true);
      const data = query ? await searchCourses(query) : await getAllCourses();
      setCourses(data?.data || data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch degree courses.");
    } finally {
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

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    setCurrentPage(1);
    fetchCourses(val);
  };

  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return courses.slice(start, start + PAGE_SIZE);
  }, [courses, currentPage]);

  if (loading && courses.length === 0) {
    return (
      <div className="degree-loading-box">
        <RefreshCw size={24} className="spin" />
        <span>Loading Degree Programs...</span>
      </div>
    );
  }

  return (
    <div className="degree-portal-container">
      {/* Header Banner */}
      <div className="degree-hero-banner">
        <div className="degree-hero-glow"></div>
        <div className="relative z-10 max-w-3xl">
          <span className="degree-badge-pill">
            <GraduationCap size={14} /> Higher Education Explorer
          </span>
          <h1 className="degree-hero-title">
            Discover Professional Undergraduate Degrees
          </h1>
          <p className="degree-hero-subtitle">
            Explore comprehensive curriculums, entrance examinations, core
            syllabus modules, and lucrative career pathways.
          </p>

          {/* Search Bar Input */}
          <div className="degree-search-wrapper mt-6">
            <Search className="degree-search-icon" size={20} />
            <input
              type="text"
              placeholder="Search by degree name or code (e.g., MBBS, CSE, BCA)..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="degree-search-input"
            />
          </div>
        </div>
      </div>

      {error && <div className="degree-error-box">{error}</div>}

      {/* Grid Showcase */}
      {courses.length === 0 ? (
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
                  <div className="degree-card-top">
                    <span className="degree-code-tag">{course.courseCode}</span>
                    <span className="degree-type-tag">
                      {course.degreeType || "UG"}
                    </span>
                  </div>

                  <h3 className="degree-card-title">{course.courseName}</h3>

                  <p className="degree-card-desc">{course.description}</p>

                  <div className="degree-meta-row">
                    <div className="degree-meta-item">
                      <Clock size={15} className="text-purple-600" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="degree-meta-item">
                      <DollarSign size={15} className="text-emerald-600" />
                      <span className="font-semibold text-emerald-700">
                        {course.averageSalary}
                      </span>
                    </div>
                  </div>

                  <div className="degree-card-footer">
                    <span className="text-xs text-gray-400 font-medium">
                      {course.categoryName || "Degree Program"}
                    </span>
                    <button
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
            totalItems={courses.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};

export default DegreeCourses;
