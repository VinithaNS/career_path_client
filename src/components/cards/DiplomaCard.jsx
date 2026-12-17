import {
  Wrench,
  Clock,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Compass
} from "lucide-react";

import "./DiplomaCard.css";

const formatRoleTitle = (role) =>
  typeof role === "string" ? role : role?.title || role?.roleTitle || "";

const isLateralEntryEligible = (scope) => {
  if (!scope) return false;
  if (typeof scope.eligibleForDirectSecondYearBE === "boolean") {
    return scope.eligibleForDirectSecondYearBE;
  }
  return Boolean(scope.isEligibleForEngineering);
};

const DiplomaCard = ({ diploma, onViewDetails }) => {
  const {
    _id,
    courseName,
    courseCode,
    categoryName,
    categoryCode,
    stream,
    shortDescription,
    duration,
    skills = [],
    averageSalary,
    lateralEntryScope,
    directJobRoles = [],
    careerOptions = []
  } = diploma;

  const primaryCategory = categoryName || stream || "Technical Diploma";
  const showSubStream =
    stream && categoryName && stream.trim() !== categoryName.trim();

  const topRoles = Array.isArray(directJobRoles)
    ? directJobRoles.map(formatRoleTitle).filter(Boolean).slice(0, 2)
    : [];

  const topCareers = Array.isArray(careerOptions)
    ? careerOptions.filter(Boolean).slice(0, 2)
    : [];

  const topSkills = Array.isArray(skills) ? skills.filter(Boolean).slice(0, 3) : [];
  const lateralEligible = isLateralEntryEligible(lateralEntryScope);

  return (
    <article className="diploma-card">
      <div className="diploma-card-header">
        <div className="diploma-card-icon">
          <Wrench size={20} />
        </div>
        <div className="diploma-badges-group">
          {categoryCode && (
            <span className="diploma-cat-code">{categoryCode}</span>
          )}
          {courseCode && <span className="diploma-badge">{courseCode}</span>}
        </div>
      </div>

      <span className="diploma-stream-label">{primaryCategory}</span>
      {showSubStream && (
        <span className="diploma-substream-label">{stream}</span>
      )}
      <h3 className="diploma-title">{courseName}</h3>

      {shortDescription && (
        <p className="diploma-short-desc">{shortDescription}</p>
      )}

      <div className="diploma-metrics">
        <div className="metric-pill">
          <Clock size={14} />
          <span>{duration || "3 Years"}</span>
        </div>
        {averageSalary && (
          <div className="metric-pill">
            <Briefcase size={14} />
            <span>{averageSalary}</span>
          </div>
        )}
        {careerOptions.length > 0 && (
          <div className="metric-pill">
            <Compass size={14} />
            <span>{careerOptions.length} Careers</span>
          </div>
        )}
      </div>

      {topSkills.length > 0 && (
        <div className="diploma-skills-row">
          {topSkills.map((skill) => (
            <span key={skill} className="diploma-skill-chip">
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="diploma-section-info">
        <strong>Direct Roles &amp; Career Options</strong>
        <p>
          {topRoles.length > 0
            ? topRoles.join(", ")
            : topCareers.length > 0
              ? topCareers.join(", ")
              : "Junior Engineer, Technician, Site Assistant"}
        </p>
      </div>

      <div className="diploma-card-footer">
        {lateralEligible && (
          <div className="lateral-pill">
            <GraduationCap size={15} />
            <span>Direct 2nd Year B.E. / B.Tech Eligible</span>
          </div>
        )}

        <button
          type="button"
          className="diploma-view-btn"
          onClick={() => onViewDetails(_id)}
        >
          <span>Explore Curriculum &amp; Scope</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
};

export default DiplomaCard;
