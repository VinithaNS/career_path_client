import { useEffect, useMemo, useState } from "react";

import {
  MapPin,
  School,
  Search,
  RefreshCw,
  Sparkles
} from "lucide-react";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  getActiveColleges,
  searchColleges
} from "../../services/collegeService";
import CollegeCard from "../../components/cards/CollegeCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./Colleges.css";

const PAGE_SIZE = 9;

const Colleges = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch =
    searchParams.get("search") || searchParams.get("course") || "";

  const [colleges, setColleges] = useState([]);
  const [search, setSearch] = useState(initialSearch);
  const [activeState, setActiveState] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadColleges = async () => {
      try {
        setLoading(true);
        setError("");

        const response = initialSearch.trim()
          ? await searchColleges(initialSearch.trim())
          : await getActiveColleges();

        if (!isMounted) return;

        if (response?.success) {
          setColleges(Array.isArray(response.data) ? response.data : []);
        } else {
          setColleges([]);
          setError(response?.message || "Unable to load colleges.");
        }
      } catch (err) {
        console.error("Colleges API Error:", err);

        if (!isMounted) return;

        setColleges([]);
        setError(err?.response?.data?.message || "Unable to load colleges.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadColleges();

    return () => {
      isMounted = false;
    };
  }, [initialSearch]);

  const states = useMemo(() => {
    const stateNames = colleges.map((c) => c.state).filter(Boolean);
    return ["All", ...new Set(stateNames)];
  }, [colleges]);

  const handleSearch = async (value) => {
    setSearch(value);
    setCurrentPage(1);

    if (!value.trim()) {
      try {
        const response = await getActiveColleges();
        if (response?.success) {
          setColleges(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error(err);
      }
      return;
    }

    try {
      setSearching(true);
      const response = await searchColleges(value);
      if (response?.success) {
        setColleges(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      console.error("College Search Error:", err);
    } finally {
      setSearching(false);
    }
  };

  const filteredColleges = useMemo(() => {
    if (activeState === "All") return colleges;
    return colleges.filter((c) => c.state === activeState);
  }, [colleges, activeState]);

  const paginatedColleges = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredColleges.slice(start, start + PAGE_SIZE);
  }, [filteredColleges, currentPage]);

  const handleViewDetails = (id) => navigate(`/colleges/${id}`);

  const stateOptions = useMemo(
    () =>
      states.map((st) => ({
        value: st,
        label: st,
        count:
          st === "All"
            ? colleges.length
            : colleges.filter((c) => c.state === st).length
      })),
    [states, colleges]
  );

  if (loading) {
    return (
      <section className="cp-page">
        <div className="colleges-loading">
          <div className="colleges-loading-icon">
            <RefreshCw className="spin" size={32} />
          </div>
          <h2>Loading colleges...</h2>
          <p>Please wait while we fetch the latest college information.</p>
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
              <School size={13} />
              <span>Colleges &amp; Universities</span>
            </span>
            <h1 className="cp-hero-title">
              Find the Right College for Your <span>Journey</span>
            </h1>
            <p className="cp-hero-desc">
              Compare courses, fees, ratings and admissions across top colleges.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Colleges summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <School size={20} />
              </div>
              <div>
                <strong>{colleges.length}+</strong>
                <span>Top Colleges</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <MapPin size={20} />
              </div>
              <div>
                <strong>{Math.max(states.length - 1, 0)}</strong>
                <span>States Covered</span>
              </div>
            </div>
          </aside>
        </div>

        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={handleSearch}
          searchPlaceholder="Search colleges, cities or affiliations..."
          searching={searching}
          options={stateOptions}
          activeValue={activeState}
          onSelectOption={(st) => {
            setActiveState(st);
            setCurrentPage(1);
          }}
          hasActiveFilters={Boolean(search.trim()) || activeState !== "All"}
          onReset={() => {
            setActiveState("All");
            handleSearch("");
          }}
        />

        {error && (
          <div className="colleges-error">
            <School size={25} />
            <div>
              <h3>Unable to load colleges</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        <section className="colleges-all-section">
          <div className="colleges-section-heading">
            <div>
              <div className="colleges-section-label">
                <Sparkles size={16} />
                <span>ALL COLLEGES</span>
              </div>
              <h2>Explore Colleges</h2>
              <p>Browse and compare colleges that match your goals.</p>
            </div>

            <div className="colleges-count">
              {filteredColleges.length}{" "}
              {filteredColleges.length === 1 ? "College" : "Colleges"}
            </div>
          </div>

          {filteredColleges.length > 0 ? (
            <>
              <div className="colleges-grid">
                {paginatedColleges.map((college) => (
                  <CollegeCard
                    key={college._id}
                    college={college}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalItems={filteredColleges.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </>
          ) : (
            <div className="colleges-empty">
              <div className="colleges-empty-icon">
                <Search size={28} />
              </div>
              <h3>No colleges found</h3>
              <p>Try a different search term or state filter.</p>
            </div>
          )}
        </section>
      </div>
    </section>
  );
};

export default Colleges;
