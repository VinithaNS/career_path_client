import { useEffect, useState } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  GraduationCap,
  ChevronRight,
  Stethoscope
} from "lucide-react";

import { getCoursesByCategoryName } from "../../services/degreeCourseService";
import { getCareerRoadmaps } from "../../services/roadmapService";

import "./CategoryCourseDetail.css";

const CategoryCoursesDetail = () => {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const decodedCategory = decodeURIComponent(categoryName || "").trim();

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const [coursesData, roadmapsData] = await Promise.all([
          getCoursesByCategoryName(decodedCategory),
          getCareerRoadmaps()
        ]);

        if (isMounted) {
          setCourses(
            Array.isArray(coursesData) ? coursesData : coursesData?.data || []
          );
          const roadmapList = Array.isArray(roadmapsData?.data)
            ? roadmapsData.data
            : Array.isArray(roadmapsData)
              ? roadmapsData
              : [];
          setRoadmaps(roadmapList);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to load category courses or roadmaps:", err);
          setError("Could not load programs for this category.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (decodedCategory) {
      fetchData();
    }
    return () => {
      isMounted = false;
    };
  }, [decodedCategory]);

  const handleCourseClick = (course) => {
    if (course?._id) {
      navigate(`/degrees/${course._id}`);
      return;
    }
    handleCourseRoadmapClick(course);
  };

  // Universal Smart Matching Handler mapping any course across all streams to its specific Roadmap
  const handleCourseRoadmapClick = (course) => {
    const courseNameLower = (course.courseName || "").toLowerCase();
    const courseCodeLower = (
      course.code ||
      course.courseCode ||
      ""
    ).toLowerCase();

    const matchedRoadmap = roadmaps.find((map) => {
      const title = (
        map.title ||
        map.roadmapName ||
        map.careerName ||
        ""
      ).toLowerCase();

      // 1. Specific Medical & Healthcare Mapping
      if (
        courseNameLower.includes("nursing") ||
        courseCodeLower.includes("nurse")
      ) {
        return title.includes("nursing") || title.includes("nurse");
      }
      if (
        courseNameLower.includes("physiotherapy") ||
        courseCodeLower.includes("bpt")
      ) {
        return title.includes("physiotherapy") || title.includes("physio");
      }
      if (
        courseNameLower.includes("ayurvedic") ||
        courseCodeLower.includes("bams")
      ) {
        return title.includes("bams") || title.includes("ayurvedic");
      }
      if (
        courseNameLower.includes("homeopathic") ||
        courseCodeLower.includes("bhms")
      ) {
        return title.includes("bhms") || title.includes("homeopathic");
      }
      if (
        courseNameLower.includes("siddha") ||
        courseCodeLower.includes("bsms")
      ) {
        return title.includes("bsms") || title.includes("siddha");
      }
      if (
        courseNameLower.includes("dental") ||
        courseCodeLower.includes("bds")
      ) {
        return title.includes("dental") || title.includes("bds");
      }
      if (
        courseNameLower.includes("pharmacy") ||
        courseCodeLower.includes("pharm") ||
        courseCodeLower.includes("pharm.d")
      ) {
        return (
          title.includes("pharmacy") ||
          title.includes("pharmacist") ||
          title.includes("pharm.d")
        );
      }
      if (
        courseNameLower.includes("mbbs") ||
        (courseNameLower.includes("medicine") &&
          !courseNameLower.includes("ayurvedic") &&
          !courseNameLower.includes("homeopathic") &&
          !courseNameLower.includes("siddha"))
      ) {
        return title.includes("mbbs") || title.includes("doctor");
      }

      // 2. Engineering, IT & General Stream Substring/Keyword Matching
      if (
        title.includes(courseNameLower) ||
        courseNameLower.includes(title) ||
        (courseCodeLower && title.includes(courseCodeLower))
      ) {
        return true;
      }

      const keywords = courseNameLower
        .replace(/[^\w\s]/g, " ")
        .split(/\s+/)
        .filter(
          (w) =>
            w.length >= 4 &&
            !["bachelor", "master", "arts", "science", "degree", "with"].includes(w)
        );
      return keywords.some((kw) => title.includes(kw));
    });

    if (matchedRoadmap) {
      navigate(`/roadmap/${matchedRoadmap._id}`);
    } else {
      const shortQuery = (course.courseName || "").split(/[—–-]/)[0].trim();
      navigate(`/roadmap?search=${encodeURIComponent(shortQuery || course.courseName)}`);
    }
  };

  return (
    <div className="category-detail-container">
      {/* Back Button */}
      <button onClick={() => navigate(-1)} className="category-back-btn">
        <ArrowLeft size={16} /> Back to Stream Overview
      </button>

      {/* Hero Banner */}
      <div className="category-hero">
        <div className="category-hero-content">
          <div className="category-hero-icon">
            <Stethoscope size={28} />
          </div>
          <div>
            <span className="category-badge">Domain Specialization</span>
            <h1 className="category-hero-title">{decodedCategory}</h1>
          </div>
        </div>
      </div>

      {/* Courses Listing Section */}
      <div className="category-content-box">
        <div className="category-content-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "#ccfbf1",
                color: "#0f766e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <GraduationCap size={20} />
            </div>
            <h3
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: "bold",
                color: "#1f2937"
              }}
            >
              Available Degree Programs
            </h3>
          </div>
          <span className="category-count-badge">
            {courses.length} Programs
          </span>
        </div>

        {loading ? (
          <div className="category-status-text">Loading programs...</div>
        ) : error ? (
          <div className="category-status-text" style={{ color: "#dc2626" }}>
            {error}
          </div>
        ) : courses.length === 0 ? (
          <div className="category-status-text">
            No specific courses listed under this category yet. Ensure records
            in your database have{" "}
            <code
              style={{
                background: "#f3f4f6",
                padding: "2px 6px",
                borderRadius: "4px"
              }}
            >
              categoryName: "{decodedCategory}"
            </code>
            .
          </div>
        ) : (
          <div className="category-courses-grid">
            {courses.map((course, i) => {
              return (
                <div
                  key={i}
                  onClick={() => handleCourseClick(course)}
                  className="category-course-card"
                >
                  <div>
                    <span className="category-course-meta">
                      {course.degreeType || course.courseCode} &bull;{" "}
                      {course.duration || "4-5 Years"}
                    </span>
                    <h4 className="category-course-title">
                      {course.courseName}
                    </h4>
                  </div>
                  <div className="category-course-footer">
                    <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600 }}>
                      Explore Degree &amp; Colleges
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCourseRoadmapClick(course);
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#7c3aed",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: 0
                      }}
                    >
                      Roadmap <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryCoursesDetail;
