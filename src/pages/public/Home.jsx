import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  ClipboardList,
  Briefcase,
  Building2,
  RefreshCw,
  ChevronRight
} from "lucide-react";

import { getHomeData } from "../../services/homeService";
import heroImage from "../../assets/images/heroImage.png";
import CourseLearningPath from "../../components/courseLearningPath/CourseLearningPath";
import DepartmentRoadmaps from "../../components/department/DepartmentRoadmap";
import EleventhGroups from "../../components/eleventhGroup/EleventhGroups";

import "./home.css";

const Home = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    careers: 0,
    colleges: 0,
    exams: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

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

    return () => {
      isMounted = false;
    };
  }, []);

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
          COLLEGE DEPARTMENTS & CAREER ROADMAPS SECTION
      ===================================================== */}
      <section
        id="home-departments"
        className="home-content-section department-roadmaps-section"
      >
        <div className="home-section-header">
          <div className="home-section-title">
            <span className="section-badge department-badge">
              COLLEGE DEPARTMENTS
            </span>
            <h2>
              Department & Career <span>Roadmaps</span>
            </h2>
            <p>
              Explore the top college departments, degree courses, and industry
              career paths.
            </p>
          </div>

          <Link to="/departments" className="section-view-all">
            View All Roadmaps
            <ChevronRight size={18} />
          </Link>
        </div>

        <div className="home-page-content">
          <DepartmentRoadmaps
            embedded={true}
            onViewRoadmap={(department) => {
              navigate(`/departments/${department.slug}`);
            }}
            onViewAll={() => {
              navigate("/departments");
            }}
          />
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
