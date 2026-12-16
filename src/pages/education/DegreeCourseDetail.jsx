import { useState, useEffect } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Clock,
  DollarSign,
  BookOpen,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Award,
  RefreshCw
} from "lucide-react";

import { getCourseById } from "../../../src/services/degreeCourseService";

import "./degreeCourse.css";

const DegreeCourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadDetails = async () => {
      try {
        setLoading(true);
        const data = await getCourseById(id);
        if (isMounted) setCourse(data?.data || data || null);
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
              <span
                key={i}
                className="px-3.5 py-2 bg-amber-50 text-amber-800 text-xs font-bold rounded-xl border border-amber-200"
              >
                {role}
              </span>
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
    </div>
  );
};

export default DegreeCourseDetail;
