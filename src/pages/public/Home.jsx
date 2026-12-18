import { useEffect, useMemo, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  ClipboardList,
  Briefcase,
  Building2,
  GraduationCap,
  RefreshCw,
  ChevronRight
} from "lucide-react";

import { getHomeData } from "../../services/homeService";
import { getActiveCourses, getAllDiplomas } from "../../services/educationService";
import heroImage from "../../assets/images/heroImage.png";
import CourseCard from "../../components/cards/CourseCard";
import DiplomaCard from "../../components/cards/DiplomaCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";
import CourseLearningPath from "../../components/courseLearningPath/CourseLearningPath";
import EleventhGroups from "../../components/eleventhGroup/EleventhGroups";

import "../education/education.css";
import "./home.css";

const HOME_GRID_PAGE_SIZE = 6;

const Home = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    careers: 0,
    colleges: 0,
    exams: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  // All Degree Programs state
  const [degreeCourses, setDegreeCourses] = useState([]);
  const [degreesLoading, setDegreesLoading] = useState(true);
  const [degreeSearch, setDegreeSearch] = useState("");
  const [degreeCategory, setDegreeCategory] = useState("All");
  const [degreePage, setDegreePage] = useState(1);

  // Polytechnic Diploma Courses state
  const [diplomaCourses, setDiplomaCourses] = useState([]);
  const [diplomasLoading, setDiplomasLoading] = useState(true);
  const [diplomaSearch, setDiplomaSearch] = useState("");
  const [diplomaCategory, setDiplomaCategory] = useState("All");
  const [diplomaLateralOnly, setDiplomaLateralOnly] = useState(false);
  const [diplomaPage, setDiplomaPage] = useState(1);

  const loadHomeData = async () => {
    const response = await getHomeData();
    const dataPayload = response?.data || response;

    if (dataPayload?.stats) {
      return {
        careers: dataPayload.stats.careers ?? 0,
        colleges: dataPayload.stats.colleges ?? 0,
        exams: dataPayload.stats.exams ?? 0
      };
    }

    return {
      careers: dataPayload?.careersCount ?? 0,
      colleges: dataPayload?.collegesCount ?? 0,
      exams: dataPayload?.examsCount ?? 0
    };
  };

  const handleRetry = () => {
    setStatsLoading(true);
    setError("");
    loadHomeData()
      .then((nextStats) => setStats(nextStats))
      .catch((err) => {
        setError(
          err?.response?.data?.message ||
            "Unable to connect to the server. Please check your backend connection."
        );
      })
      .finally(() => setStatsLoading(false));
  };

  useEffect(() => {
    let isMounted = true;
    loadHomeData()
      .then((nextStats) => {
        if (isMounted) setStats(nextStats);
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              "Unable to connect to the server. Please check your backend connection."
          );
        }
      })
      .finally(() => {
        if (isMounted) setStatsLoading(false);
      });

    getActiveCourses()
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setDegreeCourses(list);
      })
      .catch(() => {
        if (isMounted) setDegreeCourses([]);
      })
      .finally(() => {
        if (isMounted) setDegreesLoading(false);
      });

    getAllDiplomas()
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setDiplomaCourses(list);
      })
      .catch(() => {
        if (isMounted) setDiplomaCourses([]);
      })
      .finally(() => {
        if (isMounted) setDiplomasLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const degreeCategoryOptions = useMemo(() => {
    const counts = new Map();
    degreeCourses.forEach((course) => {
      const cat = (course.categoryId?.name || course.categoryName || "").trim();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return [
      { value: "All", label: "All", count: degreeCourses.length },
      ...Array.from(counts.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ value: name, label: name, count }))
    ];
  }, [degreeCourses]);

  const filteredDegreeCourses = useMemo(() => {
    const q = degreeSearch.trim().toLowerCase();
    return degreeCourses.filter((course) => {
      const cat = (course.categoryId?.name || course.categoryName || "").trim();
      const matchesCat = degreeCategory === "All" || cat === degreeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return `${course.courseName || ""} ${course.courseCode || ""} ${cat} ${course.shortDescription || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [degreeCourses, degreeCategory, degreeSearch]);

  const paginatedDegreeCourses = useMemo(() => {
    const start = (degreePage - 1) * HOME_GRID_PAGE_SIZE;
    return filteredDegreeCourses.slice(start, start + HOME_GRID_PAGE_SIZE);
  }, [filteredDegreeCourses, degreePage]);

  const diplomaCategoryOptions = useMemo(() => {
    const counts = new Map();
    diplomaCourses.forEach((d) => {
      const cat = (d.categoryName || d.stream || "Engineering & Technology").trim();
      if (cat) counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return [
      { value: "All", label: "All", count: diplomaCourses.length },
      ...Array.from(counts.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ value: name, label: name, count }))
    ];
  }, [diplomaCourses]);

  const filteredDiplomaCourses = useMemo(() => {
    const q = diplomaSearch.trim().toLowerCase();
    return diplomaCourses.filter((d) => {
      const cat = (d.categoryName || d.stream || "Engineering & Technology").trim();
      if (diplomaCategory !== "All" && cat !== diplomaCategory) return false;
      if (diplomaLateralOnly) {
        const scope = d?.lateralEntryScope;
        const eligible =
          typeof scope?.eligibleForDirectSecondYearBE === "boolean"
            ? scope.eligibleForDirectSecondYearBE
            : Boolean(scope?.isEligibleForEngineering);
        if (!eligible) return false;
      }
      if (!q) return true;
      return `${d.courseName || ""} ${d.courseCode || ""} ${cat} ${d.stream || ""} ${d.shortDescription || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [diplomaCourses, diplomaCategory, diplomaLateralOnly, diplomaSearch]);

  const paginatedDiplomaCourses = useMemo(() => {
    const start = (diplomaPage - 1) * HOME_GRID_PAGE_SIZE;
    return filteredDiplomaCourses.slice(start, start + HOME_GRID_PAGE_SIZE);
  }, [filteredDiplomaCourses, diplomaPage]);

  return (
    <section className="page">
      {error && (
        <div className="home-error" style={{ marginBottom: "1rem" }}>
          <div className="error-icon">
            <RefreshCw size={24} />
          </div>
          <h3>Unable to Load Live Stats</h3>
          <p>{error}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={handleRetry}
          >
            Try Again
            <RefreshCw size={18} />
          </button>
        </div>
      )}
      {/* =====================================================
          HERO SECTION
      ===================================================== */}
      <div className="page-wrapper">
        <div className="page-content">
          <span className="badge">FIND YOUR PERFECT CAREER PATH</span>
          <h1>
            Discover, Learn &
            <br />
            Build Your
            <span>Bright Future</span>
          </h1>
          <p>
            Explore 500+ career options, find the right courses, top colleges,
            prepare for exams and build the skills you need to succeed.
          </p>

          <div className="hero-buttons">
            <Link to="/careers" className="btn-primary">
              Explore Careers
              <ArrowRight size={18} />
            </Link>
            <Link to="/assessments" className="btn-secondary">
              Take Assessment
              <ClipboardList size={18} />
            </Link>
          </div>
        </div>

        <div className="hero-section">
          <div className="hero-visual">
            <div className="hero-blob"></div>
            <img
              src={heroImage}
              alt="Student planning career"
              className="hero-img"
            />
          </div>

          <div className="stat-cards-container">
            <Link to="/careers" className="stat-card">
              <div className="stat-icon blue">
                <Briefcase size={22} />
              </div>
              <div className="stat-info">
                <h4>{statsLoading ? "..." : `${stats.careers}+`}</h4>
                <p>Career Options</p>
              </div>
            </Link>

            <Link to="/colleges" className="stat-card">
              <div className="stat-icon green">
                <Building2 size={22} />
              </div>
              <div className="stat-info">
                <h4>{statsLoading ? "..." : `${stats.colleges}+`}</h4>
                <p>Top Colleges</p>
              </div>
            </Link>

            <Link to="/exams" className="stat-card">
              <div className="stat-icon purple">
                <ClipboardList size={22} />
              </div>
              <div className="stat-info">
                <h4>{statsLoading ? "..." : `${stats.exams}+`}</h4>
                <p>Exams Covered</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* =====================================================
          11TH GRADE GROUPS SECTION
      ===================================================== */}
      <section
        id="home-eleventh-groups"
        className="home-content-section eleventh-groups-section"
      >
        <div className="home-section-header">
          <div className="home-section-title">
            <span className="section-badge groups-badge">
              START WITH YOUR 11TH GRADE
            </span>
            <h2>
              Explore 11th Grade <span>Groups</span>
            </h2>
            <p>
              Choose your group based on your interests and strengths. Each
              group opens up different career opportunities.
            </p>
          </div>

          <Link to="/eleventh-groups" className="section-view-all">
            View All Groups
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="home-page-content">
          <EleventhGroups />
        </div>
      </section>

      {/* =====================================================
          ALL DEGREE PROGRAMS SECTION
      ===================================================== */}
      <section
        id="home-degree-programs"
        className="home-content-section degree-programs-section"
      >
        <div className="home-section-header">
          <div className="home-section-title">
            <span className="section-badge department-badge">
              HIGHER EDUCATION
            </span>
            <h2>
              All Degree <span>Programs</span>
            </h2>
            <p>
              Browse accredited undergraduate degree programs, durations,
              eligibility criteria, and career outcomes.
            </p>
          </div>

          <Link to="/education" className="section-view-all">
            View All Programs ({degreeCourses.length})
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="home-page-content">
          <DirectoryFilterBar
            searchValue={degreeSearch}
            onSearchChange={(val) => {
              setDegreeSearch(val);
              setDegreePage(1);
            }}
            searchPlaceholder="Search degree name, code, or stream..."
            options={degreeCategoryOptions}
            activeValue={degreeCategory}
            onSelectOption={(val) => {
              setDegreeCategory(val);
              setDegreePage(1);
            }}
            hasActiveFilters={Boolean(degreeSearch.trim() || degreeCategory !== "All")}
            onReset={() => {
              setDegreeSearch("");
              setDegreeCategory("All");
              setDegreePage(1);
            }}
            maxVisibleOptions={8}
          />

          {degreesLoading ? (
            <div className="courses-grid" aria-busy="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="course-card animate-pulse"
                  style={{ minHeight: 320, padding: 20 }}
                >
                  <div className="h-32 w-full rounded-xl bg-fuchsia-100/70 mb-4" />
                  <div className="h-4 w-24 rounded bg-fuchsia-100/70 mb-2" />
                  <div className="h-5 w-3/4 rounded bg-fuchsia-100/70 mb-3" />
                  <div className="h-10 w-full rounded-xl bg-fuchsia-100/70 mt-auto" />
                </div>
              ))}
            </div>
          ) : paginatedDegreeCourses.length === 0 ? (
            <div className="education-status">
              No matching degree programs found.
            </div>
          ) : (
            <>
              <div className="courses-grid">
                {paginatedDegreeCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    onViewDetails={(id) => navigate(`/education/${id}`)}
                  />
                ))}
              </div>
              <Pagination
                currentPage={degreePage}
                totalItems={filteredDegreeCourses.length}
                pageSize={HOME_GRID_PAGE_SIZE}
                onPageChange={setDegreePage}
                scrollOnChange={false}
              />
            </>
          )}
        </div>
      </section>

      {/* =====================================================
          POLYTECHNIC DIPLOMA COURSES SECTION
      ===================================================== */}
      <section
        id="home-diploma-courses"
        className="home-content-section diploma-courses-section"
      >
        <div className="home-section-header">
          <div className="home-section-title">
            <span className="section-badge groups-badge">
              POST-10TH POLYTECHNIC
            </span>
            <h2>
              Polytechnic Diploma <span>Courses</span>
            </h2>
            <p>
              Explore 3-year technical diploma courses, job roles, and direct
              2nd-year B.E./B.Tech. lateral entry pathways.
            </p>
          </div>

          <Link to="/diploma-courses" className="section-view-all">
            View All Diplomas ({diplomaCourses.length})
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="home-page-content">
          <DirectoryFilterBar
            searchValue={diplomaSearch}
            onSearchChange={(val) => {
              setDiplomaSearch(val);
              setDiplomaPage(1);
            }}
            searchPlaceholder="Search polytechnic diploma, code, or skill..."
            options={diplomaCategoryOptions}
            activeValue={diplomaCategory}
            onSelectOption={(val) => {
              setDiplomaCategory(val);
              setDiplomaPage(1);
            }}
            toggles={[
              {
                key: "lateral-entry",
                label: "Lateral Entry (2nd Yr B.E/B.Tech)",
                icon: GraduationCap,
                active: diplomaLateralOnly,
                onClick: () => {
                  setDiplomaLateralOnly((prev) => !prev);
                  setDiplomaPage(1);
                }
              }
            ]}
            hasActiveFilters={Boolean(
              diplomaSearch.trim() ||
                diplomaCategory !== "All" ||
                diplomaLateralOnly
            )}
            onReset={() => {
              setDiplomaSearch("");
              setDiplomaCategory("All");
              setDiplomaLateralOnly(false);
              setDiplomaPage(1);
            }}
            maxVisibleOptions={8}
          />

          {diplomasLoading ? (
            <div className="courses-grid" aria-busy="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="course-card animate-pulse"
                  style={{ minHeight: 300, padding: 20 }}
                >
                  <div className="h-6 w-28 rounded bg-fuchsia-100/70 mb-4" />
                  <div className="h-5 w-3/4 rounded bg-fuchsia-100/70 mb-3" />
                  <div className="h-4 w-full rounded bg-fuchsia-100/70 mb-6" />
                  <div className="h-10 w-full rounded-xl bg-fuchsia-100/70 mt-auto" />
                </div>
              ))}
            </div>
          ) : paginatedDiplomaCourses.length === 0 ? (
            <div className="education-status">
              No matching polytechnic diploma courses found.
            </div>
          ) : (
            <>
              <div className="courses-grid">
                {paginatedDiplomaCourses.map((diploma) => (
                  <DiplomaCard
                    key={diploma._id}
                    diploma={diploma}
                    onViewDetails={(id) => navigate(`/diploma-courses/${id}`)}
                  />
                ))}
              </div>
              <Pagination
                currentPage={diplomaPage}
                totalItems={filteredDiplomaCourses.length}
                pageSize={HOME_GRID_PAGE_SIZE}
                onPageChange={setDiplomaPage}
                scrollOnChange={false}
              />
            </>
          )}
        </div>
      </section>

      {/* =====================================================
          COURSE DETAILS & LEARNING PATH
      ===================================================== */}
      <section
        id="home-learning-path"
        className="home-content-section learning-path-section"
      >
        <div className="home-section-header">
          <div className="home-section-title">
            <span className="section-badge learning-badge">
              LEARN PRACTICAL SKILLS
            </span>
            <h2>
              Course Details & <span>Learning Path</span>
            </h2>
            <p>
              Get detailed fundamentals, real-world examples and handpicked
              YouTube videos for each course.
            </p>
          </div>

          <Link to="/education/learning-path" className="section-view-all">
            View All Courses
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="home-page-content">
          <CourseLearningPath embedded={true} />
        </div>
      </section>
    </section>
  );
};

export default Home;
