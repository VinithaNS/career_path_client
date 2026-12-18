import { useEffect, useState } from "react";

import { getTopCompanies } from "../../services/topCompanyService";
import EmptyState from "../../components/common/EmptyState";
import Loading from "../../components/common/Loading";

const SECTORS = [
  "All",
  "IT / Software",
  "Banking / Finance",
  "Pharma / Healthcare",
  "Automobile",
  "FMCG / Retail",
  "Energy / Power",
  "Telecom",
  "Construction / Infra",
  "Chemicals",
  "Aerospace / Defence",
  "Logistics / Ports"
];

const QUALIFICATIONS = [
  { label: "All Qualifications", value: "" },
  { label: "Diploma", value: "Diploma" },
  { label: "B.E / B.Tech", value: "B.E" },
  { label: "B.Sc / BCA", value: "B.Sc" },
  { label: "Commerce (B.Com/BBA)", value: "B.Com" },
  { label: "Pharma / Medical", value: "Pharm" }
];

const PREPARATION_STEPS = [
  {
    step: "01",
    title: "Choose Core Domain",
    desc: "Identify domain based on your 10th/11th/Diploma branch (Engineering, Finance, Healthcare, Tech)."
  },
  {
    step: "02",
    title: "Target Core Skills",
    desc: "Focus on tools demanded by top firms (Python, CAD, Accounting, React, Clinical SOPs)."
  },
  {
    step: "03",
    title: "Monitor Careers Portals",
    desc: "Track official hiring portals and off-campus entry-level drives directly from listed companies."
  },
  {
    step: "04",
    title: "Analyze Job Descriptions",
    desc: "Examine exact eligibility, skill weightage, and entrance test/interview formats."
  },
  {
    step: "05",
    title: "Build ATS Resume & Portfolio",
    desc: "Tailor your resume with domain-relevant projects, skills, and diploma/degree marks."
  },
  {
    step: "06",
    title: "Apply & Continuous Prep",
    desc: "Prepare aptitude, domain technical questions, and communication skills systematically."
  }
];

const TopCompaniesDirectory = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSector, setSelectedSector] = useState("All");
  const [selectedQualification, setSelectedQualification] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getTopCompanies({
      sector: selectedSector,
      qualification: selectedQualification,
      search: searchQuery,
      page: currentPage,
      limit: 12
    })
      .then((response) => {
        if (!cancelled && response?.success) {
          setCompanies(response.data || []);
          setTotalPages(response.totalPages || 1);
          setTotalCount(response.total || 0);
        }
      })
      .catch((error) => {
        console.error("Error fetching companies:", error);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSector, selectedQualification, searchQuery, currentPage]);

  const handleSearchChange = (e) => {
    setLoading(true);
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleSectorChange = (sector) => {
    setLoading(true);
    setSelectedSector(sector);
    setCurrentPage(1);
  };

  const handleQualificationChange = (e) => {
    setLoading(true);
    setSelectedQualification(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#FDFBFF] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Top Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-900 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-3xl">
            <span className="inline-block px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md rounded-full text-purple-100">
              Industry Intelligence & Market Roadmaps
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4 leading-tight">
              Top 100 Listed Companies & Hiring Pathways
            </h1>
            <p className="mt-3 text-purple-100 text-sm sm:text-base leading-relaxed">
              Explore leading enterprises across IT, Core Engineering, Banking,
              Healthcare, and FMCG. Discover key roles, required skills, and
              degree/diploma entry paths.
            </p>
          </div>
          {/* Subtle background decorative circle */}
          <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        </div>

        {/* 6-Step Career Formula / Action Guide */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-6 bg-purple-600 rounded-full"></div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              How to Get Hired: 6-Step Preparation Formula
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PREPARATION_STEPS.map((step, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-purple-50 shadow-sm hover:shadow-md transition-all flex items-start gap-4"
              >
                <div className="flex-shrink-0 w-11 h-11 bg-purple-50 text-purple-700 font-extrabold rounded-xl flex items-center justify-center text-sm border border-purple-100">
                  {step.step}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">
                    {step.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Filter By Sector & Education
              </h3>
              <p className="text-xs text-gray-500">
                Showing {totalCount} matching listed companies
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Qualification Filter */}
              <select
                value={selectedQualification}
                onChange={handleQualificationChange}
                className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                {QUALIFICATIONS.map((q) => (
                  <option key={q.value} value={q.value}>
                    {q.label}
                  </option>
                ))}
              </select>

              {/* Search Box */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search company, skill, or role..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full sm:w-72 pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-600 transition"
                />
                <svg
                  className="w-4 h-4 text-gray-400 absolute left-3 top-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Sector Buttons */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-50">
            {SECTORS.map((sector) => (
              <button
                key={sector}
                onClick={() => handleSectorChange(sector)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedSector === sector
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200/70"
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        {/* Company Cards Grid */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loading />
          </div>
        ) : companies.length === 0 ? (
          <EmptyState
            title="No Companies Found"
            message="Try searching for a different company name, skill, or industry sector."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <div
                key={company._id}
                className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-lg hover:border-purple-100 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Header: Rank & Sector */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-black text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100">
                      Rank #{company.rank}
                    </span>
                    <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-0.5 rounded">
                      {company.sector}
                    </span>
                  </div>

                  {/* Company Name & Market Cap */}
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-600 transition">
                    {company.name}
                  </h3>
                  {company.marketCapCategory && (
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">
                      {company.marketCapCategory}
                    </span>
                  )}

                  {/* Key Job Opportunities */}
                  <div className="mt-5">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Key Roles
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.keyJobRoles?.map((role, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-50 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium border border-slate-100"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Required Technical / Domain Skills */}
                  <div className="mt-4">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Required Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.requiredSkills?.map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-purple-50 text-purple-700 text-xs px-2.5 py-1 rounded-md font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Eligible Qualifications */}
                  <div className="mt-4">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Eligible Pathways
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.qualifications?.map((qualification, idx) => (
                        <span
                          key={idx}
                          className="bg-amber-50 text-amber-800 text-xs px-2.5 py-1 rounded-md font-medium border border-amber-100/60"
                        >
                          {qualification}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* External Career Link */}
                {company.careersUrl && (
                  <div className="mt-6 pt-4 border-t border-gray-50">
                    <a
                      href={company.careersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-purple-200 text-purple-700 text-xs font-bold hover:bg-purple-600 hover:text-white transition-all shadow-sm"
                    >
                      <span>Visit Official Careers Portal</span>
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination Navigation */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 pt-6">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-gray-700 px-3">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopCompaniesDirectory;
