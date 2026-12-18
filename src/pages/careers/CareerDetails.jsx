import { useState, useEffect } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Briefcase,
  DollarSign,
  GraduationCap,
  ShieldCheck,
  Award,
  Map
} from "lucide-react";

import { getCareerById } from "../../../src/services/careerService";

import "./careers.css";

const CareerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadCareer = async () => {
      try {
        setLoading(true);
        const data = await getCareerById(id);
        if (isMounted) setCareer(data?.data || data || null);
      } catch (err) {
        if (isMounted)
          setError(err.message || "Failed to load career details.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    if (id) loadCareer();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="career-loading-box">
        {/* Self-contained CSS spinner to prevent missing icon references */}
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
        <span>Loading Career Overview...</span>
      </div>
    );
  }

  if (error || !career) {
    return (
      <div className="career-error-container">
        <h3>Career Profile Not Found</h3>
        <p>
          {error || "The requested career information could not be retrieved."}
        </p>
        <button onClick={() => navigate(-1)} className="career-back-btn">
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const careerId = career._id?.$oid || career._id;

  return (
    <div className="career-detail-container">
      <button onClick={() => navigate(-1)} className="career-back-nav">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Hero Header */}
      <div className="career-detail-hero">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="career-code-pill">{career.careerCode}</span>
          <span className="career-badge-pill">Featured Career Track</span>
        </div>
        <h1 className="career-detail-title">{career.careerName}</h1>
        <p className="career-detail-desc">{career.description}</p>

        <div className="flex flex-wrap items-center gap-4 mt-6">
          <div className="career-salary-badge">
            <DollarSign size={18} className="text-emerald-400" />
            <span>
              Average Package: <strong>{career.averageSalary}</strong>
            </span>
          </div>

          <button
            onClick={() =>
              navigate(`/careers/roadmap/${careerId}`, {
                state: { careerName: career.careerName }
              })
            }
            className="career-roadmap-action-btn"
          >
            <Map size={18} />
            View Exact Roadmap &rarr;
          </button>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        {/* Eligibility & Education */}
        <div className="career-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Eligibility & Qualifications
            </h3>
          </div>
          <div className="space-y-4 text-sm text-gray-700">
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
              <strong className="block text-gray-900 mb-1">
                Eligibility Criteria:
              </strong>
              {career.eligibility}
            </div>
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
              <strong className="block text-gray-900 mb-2">
                Required Degrees:
              </strong>
              <div className="flex flex-wrap gap-2">
                {career.educationRequired?.map((deg, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-lg border border-purple-100"
                  >
                    {deg}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Required Skills */}
        <div className="career-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Award size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Core Technical Skills
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {career.requiredSkills?.map((skill, i) => (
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

      {/* Job Roles & Career Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        <div className="career-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Briefcase size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Associated Job Roles
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {career.jobRoles?.map((role, i) => (
              <span
                key={i}
                className="px-3.5 py-2 bg-teal-50 text-teal-800 text-xs font-bold rounded-xl border border-teal-200"
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        <div className="career-info-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <GraduationCap size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Career Scope & Industry Outlook
            </h3>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
            {career.careerScope}
          </p>
        </div>
      </div>

      {/* Next Steps in Student Guidance Flow */}
      <div className="career-info-card mt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          Continue Your Career Preparation
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/education/learning-path")}
            className="px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200 cursor-pointer transition-colors"
          >
            Subjects &amp; Learning Path &rarr;
          </button>
          <button
            type="button"
            onClick={() => navigate("/exams")}
            className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-200 cursor-pointer transition-colors"
          >
            Competitive &amp; Govt Exams &rarr;
          </button>
          <button
            type="button"
            onClick={() => navigate("/assessments")}
            className="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold rounded-xl border border-teal-200 cursor-pointer transition-colors"
          >
            Take Skill Assessment &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default CareerDetails;
