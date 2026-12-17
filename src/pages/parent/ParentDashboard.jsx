import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  BookOpen,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Map,
  TrendingUp,
  User,
  Users
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import RoleDashboardLayout from "../../components/layouts/RoleDashboardLayout";
import { getParentDashboard } from "../../services/dashboardService";

const PARENT_NAV = [
  { label: "Dashboard", to: "/parent-dashboard", icon: LayoutDashboard },
  { label: "Progress Report", to: "/parent-dashboard", icon: TrendingUp },
  { label: "Assessments", to: "/assessments", icon: Award },
  { label: "Career Roadmaps", to: "/roadmap", icon: Map },
  { label: "Courses", to: "/education", icon: BookOpen },
  { label: "Colleges", to: "/colleges", icon: Building2 },
  { label: "Exams", to: "/exams", icon: ClipboardList },
  { label: "Profile", to: "/profile", icon: User }
];

const ParentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let mounted = true;
    getParentDashboard()
      .then((res) => {
        if (mounted) setData(res?.data || null);
      })
      .catch((err) => {
        if (mounted) {
          setError(err?.response?.data?.message || "Failed to load parent dashboard.");
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const children = (data?.children || []).filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleDashboardLayout
      roleLabel="Parent Panel"
      sidebarGradient="linear-gradient(180deg, #500724 0%, #9d174d 100%)"
      accentColor="#db2777"
      navItems={PARENT_NAV}
      searchPlaceholder="Search child activity..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Monitor your child's 10th/11th stream progress and assessment reports
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* My Children */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs mb-6">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Users size={18} className="text-emerald-600" />
          My Children
        </h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading linked children...</p>
        ) : children.length === 0 ? (
          <p className="text-sm text-slate-500">
            No student accounts linked to this parent profile yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child) => (
              <div
                key={child.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{child.name}</h3>
                    <p className="text-xs text-slate-500">{child.grade}</p>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">
                    {child.overallProgress}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden mb-3">
                  <div
                    className="h-full bg-emerald-600"
                    style={{ width: `${child.overallProgress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Recent Activity
          </h2>
          {(data?.recentActivity || []).length === 0 ? (
            <p className="text-sm text-slate-500">No recent child assessments yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-sm"
                >
                  <span className="text-slate-800">{item.title}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Progress Overview
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={children}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="overallProgress" fill="#059669" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3">Quick Links</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "Explore 11th Streams", to: "/eleventh-groups" },
            { label: "Career Roadmaps", to: "/roadmap" },
            { label: "Colleges Directory", to: "/colleges" },
            { label: "AI Career Support", to: "/ai-tools" }
          ].map((link) => (
            <button
              type="button"
              key={link.to}
              onClick={() => navigate(link.to)}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-semibold text-sm hover:bg-emerald-100 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </RoleDashboardLayout>
  );
};

export default ParentDashboard;
