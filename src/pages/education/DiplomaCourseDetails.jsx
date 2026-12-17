import { useEffect, useMemo, useState } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Award,
  Compass,
  GraduationCap,
  Map
} from "lucide-react";

import { getDiplomaById } from "../../services/educationService";
import { getAllCourses } from "../../services/degreeCourseService";
import { getAllCareers } from "../../services/careerService";
import { getCareerRoadmaps } from "../../services/roadmapService";

import "./CourseDetails.css";

const extractTerms = (diploma) => {
  if (!diploma) return [];
  const raw = [
    diploma.categoryName,
    diploma.stream,
    diploma.courseName,
    ...(diploma.lateralEntryScope?.degreeBranches || []),
    ...(diploma.careerOptions || []),
    ...(diploma.directJobRoles || []),
    ...(diploma.skills || [])
  ];

  const stopWords = new Set([
    "diploma",
    "engineering",
    "technology",
    "and",
    "for",
    "with",
    "in",
    "of",
    "the",
    "b.e",
    "b.tech",
    "technician",
    "assistant",
    "specialist"
  ]);

  const terms = new Set();
  raw.filter(Boolean).forEach((entry) => {
    const cleaned = String(entry)
      .replace(/^diploma\s+in\s+/i, "")
      .replace(/^b\.?e\.?\s+|^b\.?tech\.?\s+/i, "")
      .trim()
      .toLowerCase();
    if (cleaned.length >= 3) terms.add(cleaned);
    cleaned
      .split(/[\s,&/()-]+/)
      .filter((w) => w.length >= 4 && !stopWords.has(w))
      .forEach((w) => terms.add(w));
  });
  return Array.from(terms);
};

const scoreMatches = (textBlob, terms) => {
  const hay = String(textBlob || "").toLowerCase();
  if (!hay) return 0;
  return terms.reduce((score, term) => (hay.includes(term) ? score + 1 : score), 0);
};

const unwrapList = (res) =>
  Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];

const DiplomaCourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [diploma, setDiploma] = useState(null);
  const [allDegrees, setAllDegrees] = useState([]);
  const [allCareers, setAllCareers] = useState([]);
  const [allRoadmaps, setAllRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchDiploma = async () => {
      try {
        setLoading(true);
        setError("");
        const [diplomaRes, degreesRes, careersRes, roadmapsRes] =
          await Promise.allSettled([
            getDiplomaById(id),
            getAllCourses(),
            getAllCareers(),
            getCareerRoadmaps()
          ]);

        if (!isMounted) return;

        if (diplomaRes.status !== "fulfilled") {
          throw diplomaRes.reason;
        }

        const item = diplomaRes.value?.data || diplomaRes.value;
        setDiploma(item || null);
        setAllDegrees(
          degreesRes.status === "fulfilled" ? unwrapList(degreesRes.value) : []
        );
        setAllCareers(
          careersRes.status === "fulfilled" ? unwrapList(careersRes.value) : []
        );
        setAllRoadmaps(
          roadmapsRes.status === "fulfilled" ? unwrapList(roadmapsRes.value) : []
        );
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load diploma details"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDiploma();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const keywords = useMemo(() => extractTerms(diploma), [diploma]);

  const relatedDegreeCourses = useMemo(() => {
    if (!diploma) return [];
    if (Array.isArray(diploma.relatedDegreeCourses)) {
      return diploma.relatedDegreeCourses;
    }
    return allDegrees
      .map((deg) => ({
        item: deg,
        score: scoreMatches(
          `${deg.courseName} ${deg.categoryName} ${deg.degreeType}`,
          keywords
        )
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);
  }, [diploma, allDegrees, keywords]);

  const relatedCareers = useMemo(() => {
    if (!diploma) return [];
    if (Array.isArray(diploma.relatedCareers)) {
      return diploma.relatedCareers;
    }
    return allCareers
      .map((career) => ({
        item: career,
        score: scoreMatches(
          `${career.careerName} ${(career.jobRoles || []).join(" ")} ${(career.requiredSkills || []).join(" ")}`,
          keywords
        )
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);
  }, [diploma, allCareers, keywords]);

  const relatedRoadmaps = useMemo(() => {
    if (!diploma) return [];
    if (Array.isArray(diploma.relatedRoadmaps)) {
      return diploma.relatedRoadmaps;
    }
    return allRoadmaps
      .map((rm) => ({
        item: rm,
        score: scoreMatches(
          `${rm.title} ${(rm.recommendedCourses || []).join(" ")} ${(rm.requiredSkills || []).join(" ")}`,
          keywords
        )
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);
  }, [diploma, allRoadmaps, keywords]);

  if (loading) {
    return (
      <div className="course-details-state">
        <div className="pure-css-loader"></div>
        <p>Loading Polytechnic Course Details...</p>
      </div>
    );
  }

  if (error || !diploma) {
    return (
      <div className="course-details-state error">
        <h2>Course Not Found</h2>
        <p>{error}</p>
        <button type="button" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  const lateralDegrees = Array.isArray(diploma.lateralEntryScope?.degreeBranches)
    ? diploma.lateralEntryScope.degreeBranches
    : [];
  const careerOptions = Array.isArray(diploma.careerOptions)
    ? diploma.careerOptions
    : [];
  const directJobRoles = Array.isArray(diploma.directJobRoles)
    ? diploma.directJobRoles
    : [];
  const colleges = Array.isArray(diploma.colleges) ? diploma.colleges : [];

  const findDegreeMatch = (name) => {
    const target = String(name || "").toLowerCase();
    return allDegrees.find(
      (d) =>
        d?.courseName?.toLowerCase() === target ||
        d?.courseName?.toLowerCase().includes(target) ||
        target.includes(String(d?.courseName || "").toLowerCase())
    );
  };

  const findCareerMatch = (name) => {
    const target = String(name || "").toLowerCase();
    return allCareers.find(
      (c) =>
        c?.careerName?.toLowerCase() === target ||
        c?.careerName?.toLowerCase().includes(target) ||
        c?.jobRoles?.some((r) => r?.toLowerCase().includes(target))
    );
  };

  return (
    <div className="course-details-page bg-[#fdf9fc]">
      <div className="course-details-container">
        <button
          type="button"
          className="cp-back-pill"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div
          className="rounded-3xl p-8 md:p-10 mb-8 border border-[#f0dff2] shadow-sm"
          style={{
            background: "var(--cp-hero-bg)"
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fce7f3] border border-[#f5c2e0] text-[#db2777]">
              {diploma.categoryName || diploma.stream || "Polytechnic Diploma"}
            </span>
            {diploma.categoryCode && (
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#f5e8fb] border border-[#e9d5ff] text-[#8b2fc9]">
                {diploma.categoryCode}
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-white border border-[#f0dff2] text-[#2d123f]">
              {diploma.courseCode || "DIPLOMA"}
            </span>
            {diploma.stream &&
              diploma.stream !== diploma.categoryName && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/80 border border-[#f0dff2] text-[#5b4d66]">
                  Stream: {diploma.stream}
                </span>
              )}
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold m-0 mb-3 text-[#2d123f]">
            {diploma.courseName}
          </h1>
          <p className="text-[#5b4d66] text-sm md:text-base leading-relaxed m-0 max-w-3xl">
            {diploma.shortDescription || diploma.description}
          </p>
        </div>

        <div className="course-details-grid">
          <div className="course-main-column">
            <div className="details-card">
              <h3>About This Program</h3>
              <p>{diploma.description || diploma.shortDescription}</p>
            </div>

            {lateralDegrees.length > 0 && (
              <div className="details-card">
                <div className="card-header-icon-wrap">
                  <Award size={20} color="#db2777" />
                  <h3>Direct Lateral Entry (2nd Year B.E. / B.Tech.)</h3>
                </div>
                <p className="card-sub-hint">
                  {diploma.lateralEntryScope?.eligibleForDirectSecondYearBE
                    ? "Diploma holders can join directly in the 2nd year (3rd semester) of these engineering branches:"
                    : "Higher-study pathways related to this diploma:"}
                </p>
                <div className="lateral-degrees-grid">
                  {lateralDegrees.map((deg, i) => {
                    const matched = findDegreeMatch(deg);
                    return (
                      <button
                        type="button"
                        key={i}
                        onClick={() =>
                          navigate(
                            matched
                              ? `/education/${matched._id}`
                              : `/education?search=${encodeURIComponent(deg)}`
                          )
                        }
                        className="lateral-degree-item w-full text-left justify-between hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <CheckCircle2 size={16} color="#0d9488" />
                          <span>{deg}</span>
                        </span>
                        <ArrowRight size={14} className="text-indigo-600 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {relatedDegreeCourses.length > 0 && (
              <div className="details-card">
                <div className="card-header-icon-wrap">
                  <GraduationCap size={20} color="#8b2fc9" />
                  <h3>Connected Degree Courses</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {relatedDegreeCourses.map((deg) => (
                    <button
                      type="button"
                      key={deg._id}
                      onClick={() => navigate(`/education/${deg._id}`)}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-left transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-bold uppercase text-teal-700 block">
                        {deg.degreeType || deg.categoryName}
                      </span>
                      <strong className="text-sm text-slate-900 block mt-0.5">
                        {deg.courseName}
                      </strong>
                      <span className="text-xs text-indigo-600 font-semibold inline-flex items-center gap-1 mt-1.5">
                        View Degree <ArrowRight size={12} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {diploma.skills && diploma.skills.length > 0 && (
              <div className="details-card">
                <h3>Technical Skills You Will Develop</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {diploma.skills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-lg bg-[#f5e8fb] border border-[#f0dff2] text-[#8b2fc9] text-xs font-semibold"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {careerOptions.length > 0 && (
              <div className="details-card">
                <div className="card-header-icon-wrap">
                  <Compass size={20} color="#8b2fc9" />
                  <h3>Career Options</h3>
                </div>
                <div className="lateral-degrees-grid mt-2">
                  {careerOptions.map((option, i) => {
                    const matchedCareer = findCareerMatch(option);
                    return (
                      <button
                        type="button"
                        key={i}
                        onClick={() =>
                          navigate(
                            matchedCareer
                              ? `/careers/${matchedCareer._id}`
                              : `/careers`
                          )
                        }
                        className="lateral-degree-item w-full text-left justify-between hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Compass size={16} color="#0d9488" />
                          <span>{option}</span>
                        </span>
                        <ArrowRight size={14} className="text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {directJobRoles.length > 0 && (
              <div className="details-card">
                <h3>Immediate Job Roles</h3>
                <div className="lateral-degrees-grid">
                  {directJobRoles.map((role, i) => {
                    const matchedCareer = findCareerMatch(role);
                    return (
                      <button
                        type="button"
                        key={i}
                        onClick={() =>
                          navigate(
                            matchedCareer
                              ? `/careers/${matchedCareer._id}`
                              : `/careers`
                          )
                        }
                        className="lateral-degree-item w-full text-left justify-between hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Briefcase size={16} color="#4f46e5" />
                          <span>{role}</span>
                        </span>
                        <ArrowRight size={14} className="text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {relatedCareers.length > 0 && (
              <div className="details-card">
                <div className="card-header-icon-wrap">
                  <Briefcase size={20} color="#8b2fc9" />
                  <h3>Related Career Profiles</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {relatedCareers.map((career) => (
                    <button
                      type="button"
                      key={career._id}
                      onClick={() => navigate(`/careers/${career._id}`)}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-left transition-colors cursor-pointer"
                    >
                      <strong className="text-sm text-slate-900 block">
                        {career.careerName}
                      </strong>
                      {career.averageSalary && (
                        <span className="text-xs text-teal-700 font-semibold block mt-1">
                          Avg. Salary: {career.averageSalary}
                        </span>
                      )}
                      <span className="text-xs text-indigo-600 font-semibold inline-flex items-center gap-1 mt-1.5">
                        Explore Career <ArrowRight size={12} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {colleges.length > 0 && (
              <div className="details-card">
                <div className="card-header-icon-wrap">
                  <Building2 size={20} color="#db2777" />
                  <h3>Offering Colleges</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {colleges.map((col, i) => {
                    const collegeLabel =
                      typeof col === "string"
                        ? col
                        : col?.collegeName || col?.name || "Polytechnic College";
                    return (
                      <button
                        type="button"
                        key={col?._id || i}
                        onClick={() =>
                          navigate(col?._id ? `/colleges/${col._id}` : "/colleges")
                        }
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-left transition-colors cursor-pointer"
                      >
                        <strong className="text-sm text-slate-900 block">
                          {collegeLabel}
                        </strong>
                        <span className="text-xs text-indigo-600 font-semibold inline-flex items-center gap-1 mt-1">
                          View College <ArrowRight size={12} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="details-card">
              <div className="card-header-icon-wrap">
                <Map size={20} color="#8b2fc9" />
                <h3>Connected Career Roadmaps</h3>
              </div>
              {relatedRoadmaps.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {relatedRoadmaps.map((roadmap) => (
                    <button
                      type="button"
                      key={roadmap._id}
                      onClick={() => navigate(`/roadmap/${roadmap._id}`)}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 text-left transition-colors cursor-pointer"
                    >
                      <strong className="text-sm text-slate-900 block">
                        {roadmap.title}
                      </strong>
                      <span className="text-xs text-slate-500 block mt-1">
                        Duration: {roadmap.duration || "Structured Path"}
                      </span>
                      <span className="text-xs text-teal-700 font-semibold inline-flex items-center gap-1 mt-1.5">
                        Open Step-by-Step Roadmap <ArrowRight size={12} />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-sm text-slate-600 mb-3">
                    Explore step-by-step skill &amp; career roadmaps matching{" "}
                    <strong>{diploma.courseName}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/roadmap?search=${encodeURIComponent(
                          diploma.stream ||
                            diploma.categoryName ||
                            diploma.courseName
                        )}`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 cursor-pointer"
                  >
                    <span>Browse Career Roadmaps</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="course-sidebar-column">
            <div className="side-metric-card">
              <span className="metric-label">Category</span>
              <h4>
                {diploma.categoryName || diploma.stream || "Polytechnic"}
                {diploma.categoryCode ? ` (${diploma.categoryCode})` : ""}
              </h4>
            </div>

            <div className="side-metric-card">
              <span className="metric-label">Course Duration</span>
              <h4>{diploma.duration || "3 Years (6 Semesters)"}</h4>
            </div>

            <div className="side-metric-card">
              <span className="metric-label">Entry Salary Projection</span>
              <h4>{diploma.averageSalary || "₹2.5 - 4.5 LPA"}</h4>
            </div>

            <div className="side-metric-card">
              <span className="metric-label">Eligibility</span>
              <p className="eligibility-note">
                {diploma.eligibility ||
                  "Pass in 10th Standard (SSLC) with minimum required marks."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiplomaCourseDetails;
