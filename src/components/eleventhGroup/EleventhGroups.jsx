import { useNavigate } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import {
  useActiveEleventhGroups,
  usePrefetchEleventhGroup
} from "../../hooks/useEleventhGroups";

import "./eleventhGroup.css";

const GROUP_THEMES = {
  SCIENCE: {
    badge: "Science",
    gradient: "linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)",
    iconBg: "#dbeafe",
    color: "#2563eb",
    icon: "🔬"
  },
  COMMERCE: {
    badge: "Commerce",
    gradient: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
    iconBg: "#a7f3d0",
    color: "#059669",
    icon: "🪙"
  },
  ARTS: {
    badge: "Humanities",
    gradient: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
    iconBg: "#fde68a",
    color: "#d97706",
    icon: "📚"
  },
  VOCATIONAL: {
    badge: "Vocational",
    gradient: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)",
    iconBg: "#99f6e4",
    color: "#0d9488",
    icon: "⚙️"
  },
  DEFAULT: {
    badge: "General",
    gradient: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)",
    iconBg: "#fbcfe8",
    color: "#db2777",
    icon: "🧬"
  }
};

const getTheme = (code = "", name = "") => {
  const key = (code + " " + name).toUpperCase();
  if (key.includes("BIO") || key.includes("MATH"))
    return GROUP_THEMES["DEFAULT"];
  if (key.includes("SCI") || key.includes("COMP"))
    return GROUP_THEMES["SCIENCE"];
  if (key.includes("COMMERCE") || key.includes("ACC"))
    return GROUP_THEMES["COMMERCE"];
  if (key.includes("ARTS") || key.includes("HUMAN"))
    return GROUP_THEMES["ARTS"];
  if (key.includes("VOC") || key.includes("SKILL"))
    return GROUP_THEMES["VOCATIONAL"];
  return GROUP_THEMES["DEFAULT"];
};

const EleventhGroupSkeleton = () => (
  <div
    className="eleventh-showcase-grid"
    aria-busy="true"
    aria-label="Loading 11th streams"
  >
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="eleventh-modern-card animate-pulse"
        style={{ minHeight: 220 }}
      >
        <div className="w-12 h-12 rounded-2xl bg-slate-200 mb-4" />
        <div className="h-5 w-3/4 rounded bg-slate-200 mb-3" />
        <div className="flex flex-wrap gap-2 mb-5">
          <div className="h-4 w-16 rounded-full bg-slate-200" />
          <div className="h-4 w-14 rounded-full bg-slate-200" />
          <div className="h-4 w-16 rounded-full bg-slate-200" />
        </div>
        <div className="h-9 w-28 rounded-xl bg-slate-200 mt-auto" />
      </div>
    ))}
  </div>
);

const EleventhGroups = () => {
  const navigate = useNavigate();
  const {
    data: groups = [],
    isLoading,
    isError,
    error
  } = useActiveEleventhGroups();
  const prefetchGroup = usePrefetchEleventhGroup();

  if (isLoading) {
    return <EleventhGroupSkeleton />;
  }

  if (isError) {
    return (
      <div className="eleventh-error-box">
        {error?.message || "Failed to load 11th grade groups."}
      </div>
    );
  }

  return (
    <div className="eleventh-showcase-grid">
      {groups.map((group) => {
        const groupId = group._id || group.id;
        // Safe fallbacks for different property naming conventions from backend
        const gCode = group.groupCode || group.code || "";
        const gName =
          group.groupName || group.name || group.title || "Unnamed Stream";
        const subjects = group.coreSubjects || group.subjects || [];

        const theme = getTheme(gCode, gName);

        return (
          <div
            key={groupId}
            className="eleventh-modern-card"
            style={{ "--card-accent": theme.color }}
            onMouseEnter={() => prefetchGroup(groupId)}
            onFocus={() => prefetchGroup(groupId)}
          >
            <div
              className="card-ambient-glow"
              style={{ background: theme.gradient }}
            ></div>

            <div
              className="card-illustration-wrap"
              style={{ background: theme.iconBg }}
            >
              <span className="card-emoji-visual">{theme.icon}</span>
            </div>

            <h3 className="card-group-title">{gName}</h3>

            <div className="card-subject-pill-row">
              {subjects.slice(0, 4).map((sub, i) => (
                <span key={i} className="card-subject-dot">
                  {sub}
                </span>
              ))}
            </div>

            <button
              type="button"
              className="card-explore-action"
              onClick={() => navigate(`/eleventh-groups/${groupId}`)}
            >
              <span>Explore</span>
              <ArrowRight size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default EleventhGroups;
