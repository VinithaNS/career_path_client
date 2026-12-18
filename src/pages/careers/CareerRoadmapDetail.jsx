import { useState, useEffect } from "react";

import { useParams, useNavigate, useLocation } from "react-router-dom";

import { ArrowLeft, CheckCircle2, Clock, Terminal, Wrench } from "lucide-react";

import { getRoadmapByCareerId } from "../../../src/services/careerService";

import "./CareerRoadmap.css";

const CareerRoadmapDetail = () => {
  const { careerId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const careerNameFromState = location.state?.careerName || "";
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadRoadmap = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getRoadmapByCareerId(careerId, careerNameFromState);
        const resolved = data?.data || data || null;
        if (isMounted) setRoadmap(resolved);
      } catch (err) {
        if (isMounted)
          setError(err.message || "Failed to load career milestone roadmap.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    if (careerId) loadRoadmap();
    return () => {
      isMounted = false;
    };
  }, [careerId, careerNameFromState]);

  if (loading) {
    return (
      <div className="career-loading-box">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
        <span>Loading Step-by-Step Roadmap...</span>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="career-error-container">
        <h3>Exact Roadmap Not Available</h3>
        <p>
          {error ||
            `No exact milestone roadmap is linked yet${
              careerNameFromState ? ` for "${careerNameFromState}"` : ""
            }.`}
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          <button onClick={() => navigate(-1)} className="career-back-btn">
            <ArrowLeft size={16} /> Go Back
          </button>
          <button
            onClick={() =>
              navigate(
                careerNameFromState
                  ? `/roadmap?search=${encodeURIComponent(careerNameFromState)}`
                  : "/roadmap"
              )
            }
            className="career-back-btn"
          >
            Browse All Roadmaps
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="career-detail-container">
      <button onClick={() => navigate(-1)} className="career-back-nav">
        <ArrowLeft size={16} /> Back to Career Overview
      </button>

      {/* Roadmap Hero Banner */}
      <div className="career-roadmap-hero">
        <span className="career-code-pill">Milestone Action Plan</span>
        <h1 className="career-detail-title mt-2">{roadmap.title}</h1>
        <p className="career-detail-desc">{roadmap.description}</p>
        <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-purple-200 bg-purple-900/40 px-3 py-1.5 rounded-lg w-fit border border-purple-400/20">
          <Clock size={14} /> Estimated Timeline:{" "}
          {roadmap.duration || "12 - 18 Months"}
        </div>
      </div>

      {/* Steps Timeline */}
      <div className="mt-10 space-y-8">
        {roadmap.steps?.map((step, index) => (
          <div key={index} className="career-step-card">
            <div className="flex items-center justify-between mb-4">
              <span className="career-step-number">
                Step {step.stepNumber || index + 1}
              </span>
              {step.estimatedDuration && (
                <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                  {step.estimatedDuration}
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {step.title}
            </h3>
            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
              {step.description}
            </p>

            {/* Topics Grid */}
            {step.topics?.length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Core Topics to Master
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {step.topics.map((topic, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs font-semibold text-gray-800"
                    >
                      <CheckCircle2
                        size={14}
                        className="text-purple-600 flex-shrink-0"
                      />
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tools & Mini Project */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              {step.tools?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Wrench size={14} className="text-indigo-600" /> Recommended
                    Tools
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {step.tools.map((tool, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg border border-indigo-100"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {step.miniProject && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Terminal size={14} className="text-emerald-600" />{" "}
                    Milestone Mini-Project
                  </h4>
                  <p className="text-xs text-gray-700 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 font-medium leading-relaxed">
                    {step.miniProject}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Next Steps */}
      <div className="career-step-card mt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          Next Steps After Exploring This Roadmap
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/education/learning-path")}
            className="px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200 cursor-pointer transition-colors"
          >
            Subjects &amp; Learning Videos &rarr;
          </button>
          <button
            type="button"
            onClick={() => navigate("/exams")}
            className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-200 cursor-pointer transition-colors"
          >
            Relevant Competitive Exams &rarr;
          </button>
          <button
            type="button"
            onClick={() => navigate("/assessments")}
            className="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold rounded-xl border border-teal-200 cursor-pointer transition-colors"
          >
            Test Your Readiness (Assessments) &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default CareerRoadmapDetail;
