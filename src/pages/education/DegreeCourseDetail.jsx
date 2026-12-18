import { useState, useEffect, useMemo } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Clock,
  DollarSign,
  BookOpen,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Award,
  RefreshCw
} from "lucide-react";

import { getActiveColleges } from "../../../src/services/collegeService";
import { getCourseById } from "../../../src/services/degreeCourseService";

import "./degreeCourse.css";

const extractMatchKeywords = (course) => {
  if (!course) return [];
  const raw = [
    course.courseName,
    course.courseCode,
    course.categoryName,
    course.admissionProcess
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const stopWords = new Set([
    "bachelor",
    "master",
    "degree",
    "science",
    "arts",
    "course",
    "and",
    "the",
    "with",
    "for",
    "in",
    "of"
  ]);

  const tokens = raw
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  if (raw.includes("mbbs") || raw.includes("medical") || raw.includes("medicine")) {
    tokens.push("medical", "medicine", "mbbs", "health", "aiims", "neet");
  }
  if (raw.includes("engineering") || raw.includes("b.e") || raw.includes("b.tech")) {
    tokens.push("engineering", "technology", "institute", "polytechnic", "jee");
  }
  if (raw.includes("commerce") || raw.includes("b.com") || raw.includes("bba")) {
    tokens.push("commerce", "management", "business");
  }

  return [...new Set(tokens)];
};

const DegreeCourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadDetails = async () => {
      try {
        setLoading(true);
        const [courseRes, collegesRes] = await Promise.all([
          getCourseById(id),
          getActiveColleges().catch(() => ({ data: [] }))
        ]);
        if (isMounted) {
          setCourse(courseRes?.data || courseRes || null);
          const list = collegesRes?.data || collegesRes || [];
          setColleges(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (isMounted)
          setError(err.message || "Failed to load degree course details.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    if (id) loadDetails();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const matchingColleges = useMemo(() => {
    if (!course || !colleges.length) return [];
    const keywords = extractMatchKeywords(course);
    if (!keywords.length) return colleges.slice(0, 6);

    const scored = colleges
      .map((col) => {
        const hay = `${col.collegeName || ""} ${col.description || ""} ${col.affiliation || ""} ${(col.entranceExams || []).join(" ")}`.toLowerCase();
        const hits = keywords.filter((kw) => hay.includes(kw)).length;
        return { col, hits };
      })
      .filter((item) => item.hits > 0)
      .sort((a, b) => b.hits - a.hits);

    return scored.slice(0, 6).map((item) => item.col);
  }, [course, colleges]);

  if (loading) {
    return (
      <div className="degree-loading-box">
        <RefreshCw size={24} className="spin" />
        <span>Loading Degree Curriculum...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="degree-error-container">
        <h3>Degree Course Not Found</h3>
        <p>{error || "The requested program could not be retrieved."}</p>
        <button onClick={() => navigate(-1)} className="degree-back-btn">
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="degree-detail-container">
      {/* Navigation Return */}
      <button onClick={() => navigate(-1)} className="degree-back-nav">
        <ArrowLeft size={16} /> Back to Degree Programs
      </button>

      {/* Hero Header */}
      <div className="degree-detail-hero">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="degree-code-pill">{course.courseCode}</span>
          <span className="degree-type-pill">
            {course.degreeType || "UG Degree"}
          </span>
          <span className="degree-duration-pill">
            <Clock size={14} /> {course.duration}
          </span>
        </div>
        <h1 className="degree-detail-title">{course.courseName}</h1>
        <p className="degree-detail-desc">{course.description}</p>

        <div className="degree-salary-badge mt-6">
          <DollarSign size={18} className="text-emerald-400" />
          <span>
            Average Career Compensation: <strong>{course.averageSalary}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        {/* Eligibility & Admission Box */}
        <div className="degree-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Eligibility & Admission
            </h3>
          </div>
          <div className="space-y-4 text-sm text-gray-700">
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
              <strong className="block text-gray-900 mb-1">
                Eligibility Requirement:
              </strong>
              {course.eligibility}
            </div>
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
              <strong className="block text-gray-900 mb-1">
                Admission Process:
              </strong>
              {course.admissionProcess}
            </div>
          </div>
        </div>

        {/* Skills Acquired Box */}
        <div className="degree-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Award size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Key Technical Skills
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {course.skills?.map((skill, i) => (
              <span
                key={i}
                className="px-3.5 py-2 bg-indigo-50/70 text-indigo-700 text-xs font-semibold rounded-xl border border-indigo-100"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Core Syllabus Modules */}
      <div className="degree-info-card mt-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <BookOpen size={20} />
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            Core Curriculum & Subjects
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {course.subjects?.map((sub, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 text-sm font-semibold text-gray-800"
            >
              <CheckCircle2 size={18} className="text-teal-600 flex-shrink-0" />
              <span>{sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Career Roles & Higher Studies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        <div className="degree-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Briefcase size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Target Job Roles
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {course.jobRoles?.map((role, i) => (
              <button
                key={i}
                type="button"
                onClick={() => navigate(`/careers/${encodeURIComponent(role)}`)}
                className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 cursor-pointer transition-colors"
              >
                {role} &rarr;
              </button>
            ))}
          </div>
        </div>

        <div className="degree-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <GraduationCap size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Higher Education Pathways
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {course.higherStudies?.map((study, i) => (
              <span
                key={i}
                className="px-3.5 py-2 bg-rose-50 text-rose-800 text-xs font-bold rounded-xl border border-rose-200"
              >
                {study}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Available Colleges Offering Related Programs */}
      <div className="degree-info-card mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Available Colleges for {course.courseName}
              </h3>
              <p className="text-xs text-gray-500">
                Explore colleges, entrance exams, and campus details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/colleges")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200 cursor-pointer"
          >
            Browse All Colleges <ArrowRight size={14} />
          </button>
        </div>

        {matchingColleges.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingColleges.map((col) => (
              <div
                key={col._id}
                onClick={() => navigate(`/colleges/${col._id}`)}
                className="p-4 bg-gray-50 hover:bg-purple-50/40 rounded-2xl border border-gray-100 cursor-pointer transition-all"
              >
                <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold bg-purple-100 text-purple-700 rounded-full mb-2">
                  {col.collegeType || "College"}
                </span>
                <h4 className="text-sm font-bold text-gray-900 mb-1">
                  {col.collegeName}
                </h4>
                {(col.city || col.state) && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                    <MapPin size={12} />
                    {[col.city, col.state].filter(Boolean).join(", ")}
                  </p>
                )}
                <span className="text-xs font-semibold text-purple-700 inline-flex items-center gap-1">
                  View College Details <ArrowRight size={12} />
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Click &ldquo;Browse All Colleges&rdquo; above to search colleges in the directory.
          </p>
        )}
      </div>
    </div>
  );
};

export default DegreeCourseDetail;
