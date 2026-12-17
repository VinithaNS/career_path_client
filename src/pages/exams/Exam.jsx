import { useEffect, useMemo, useState } from "react";

import { ClipboardList, Layers, RefreshCw, Sparkles } from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  getActiveGovernmentExams,
  searchGovernmentExams
} from "../../services/governmentExamService";
import ExamCard from "../../components/cards/ExamCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./Exams.css";

const PAGE_SIZE = 9;

const Exams = () => {
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getActiveGovernmentExams();

        if (!isMounted) return;

        if (response?.success) {
          setExams(Array.isArray(response.data) ? response.data : []);
        } else {
          setError(response?.message || "Unable to load exams.");
        }
      } catch (err) {
        console.error("Exams API Error:", err);
        if (!isMounted) return;
        setError(err?.response?.data?.message || "Unable to load exams.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const examTypes = useMemo(() => {
    const types = exams.map((e) => e.examType).filter(Boolean);
    return ["All", ...new Set(types)];
  }, [exams]);

  const handleSearch = async (value) => {
    setSearch(value);
    setCurrentPage(1);

    if (!value.trim()) {
      try {
        const response = await getActiveGovernmentExams();
        if (response?.success) setExams(response.data || []);
      } catch (err) {
        console.error(err);
      }
      return;
    }

    try {
      setSearching(true);
      const response = await searchGovernmentExams(value);
      if (response?.success) setExams(response.data || []);
    } catch (err) {
      console.error("Exam Search Error:", err);
    } finally {
      setSearching(false);
    }
  };

  const filteredExams = useMemo(() => {
    if (activeType === "All") return exams;
    return exams.filter((e) => e.examType === activeType);
  }, [exams, activeType]);

  const paginatedExams = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredExams.slice(start, start + PAGE_SIZE);
  }, [filteredExams, currentPage]);

  const handleViewDetails = (id) => navigate(`/exams/${id}`);

  const typeOptions = useMemo(
    () =>
      examTypes.map((type) => ({
        value: type,
        label: type,
        count:
          type === "All"
            ? exams.length
            : exams.filter((e) => e.examType === type).length
      })),
    [examTypes, exams]
  );

  if (loading) {
    return (
      <section className="cp-page">
        <div className="exams-loading">
          <RefreshCw className="spin" size={32} />
          <h2>Loading exams...</h2>
        </div>
      </section>
    );
  }

  return (
    <section className="cp-page">
      <div className="cp-container">
        <div className="cp-hero-card">
          <div>
            <span className="cp-eyebrow-pill">
              <ClipboardList size={13} />
              <span>Prepare Better</span>
            </span>
            <h1 className="cp-hero-title">
              Government Exams, <span>Simplified</span>
            </h1>
            <p className="cp-hero-desc">
              Explore eligibility criteria, syllabus and exam patterns for top
              government exams.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Exams summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <ClipboardList size={20} />
              </div>
              <div>
                <strong>{exams.length}+</strong>
                <span>Exams Covered</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{Math.max(examTypes.length - 1, 0)}</strong>
                <span>Exam Categories</span>
              </div>
            </div>
          </aside>
        </div>

        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={handleSearch}
          searchPlaceholder="Search exams, codes or conducting authorities..."
          searching={searching}
          options={typeOptions}
          activeValue={activeType}
          onSelectOption={(type) => {
            setActiveType(type);
            setCurrentPage(1);
          }}
          hasActiveFilters={Boolean(search.trim()) || activeType !== "All"}
          onReset={() => {
            setActiveType("All");
            handleSearch("");
          }}
        />

        {error && (
          <div className="exams-error">
            <ClipboardList size={25} />
            <div>
              <h3>Unable to load exams</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        <div className="exams-section-heading">
          <div>
            <div className="exams-section-label">
              <Sparkles size={16} />
              <span>ALL EXAMS</span>
            </div>
            <h2>Explore Exams</h2>
          </div>
          <div className="exams-count">
            {filteredExams.length}{" "}
            {filteredExams.length === 1 ? "Exam" : "Exams"}
          </div>
        </div>

        {filteredExams.length > 0 ? (
          <>
            <div className="exams-grid">
              {paginatedExams.map((exam) => (
                <ExamCard
                  key={exam._id}
                  exam={exam}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredExams.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        ) : (
          <div className="exams-empty">
            <h3>No exams found</h3>
            <p>Try a different search term or category.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Exams;
