import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Map,
  Settings,
  Sparkles,
  Users
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import RoleDashboardLayout from "../../components/layouts/RoleDashboardLayout";
import { getAdminDashboard } from "../../services/dashboardService";

const PIE_COLORS = ["#8b2fc9", "#db2777", "#a855f7", "#059669", "#f59e0b"];

const ADMIN_NAV = [
  { label: "Dashboard", to: "/admin-dashboard", icon: LayoutDashboard },
  { label: "Users", to: "/profile", icon: Users },
  { label: "Careers", to: "/careers", icon: Briefcase },
  { label: "Career Roadmaps", to: "/roadmap", icon: Map },
  { label: "Courses", to: "/education", icon: GraduationCap },
  { label: "Colleges", to: "/colleges", icon: Building2 },
  { label: "Exams", to: "/exams", icon: ClipboardList },
  { label: "Assessments", to: "/assessments", icon: Award },
  { label: "Resources", to: "/resources", icon: BookOpen },
  { label: "AI Tools", to: "/ai-tools", icon: Sparkles },
  { label: "Departments", to: "/departments", icon: Compass },
  { label: "Settings", to: "/profile", icon: Settings }
];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let mounted = true;
    getAdminDashboard()
      .then((res) => {
        if (mounted) setData(res?.data || null);
      })
      .catch((err) => {
        if (mounted) {
          setError(err?.response?.data?.message || "Failed to load admin dashboard.");
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const stats = data?.stats || {};
  const systemOverview = data?.systemOverview || {};
  const recentRegistrations = (data?.recentRegistrations || []).filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleDashboardLayout
      roleLabel="Admin Panel"
      sidebarGradient="linear-gradient(180deg, #2d123f 0%, #4c1d95 65%, #701a75 100%)"
      accentColor="#8b2fc9"
      navItems={ADMIN_NAV}
      searchPlaceholder="Search registrations..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Platform overview powered by live MongoDB collections
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Students",
            value: stats.totalStudents ?? 0,
            icon: Users,
            bg: "bg-indigo-50 text-indigo-600"
          },
          {
            label: "Total Careers",
            value: stats.totalCareers ?? 0,
            icon: Briefcase,
            bg: "bg-emerald-50 text-emerald-600"
          },
          {
            label: "Total Colleges",
            value: stats.totalColleges ?? 0,
            icon: Building2,
            bg: "bg-amber-50 text-amber-600"
          },
          {
            label: "Total Exams",
            value: stats.totalExams ?? 0,
            icon: FileText,
            bg: "bg-teal-50 text-teal-600"
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  {loading ? "..." : card.value.toLocaleString()}
                </p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.bg}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Students Growth (This Year)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.studentsGrowth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="students"
                  stroke="#8b2fc9"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Students by Interest
          </h2>
          {(data?.studentsByInterest || []).length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">
              No student interest records in database yet.
            </p>
          ) : (
            <>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.studentsByInterest}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={70}
                    >
                      {data.studentsByInterest.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {data.studentsByInterest.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs text-slate-600"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Recent Registrations
          </h2>
          {recentRegistrations.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">No recent registrations found.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2">Registered On</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRegistrations.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 font-medium text-slate-800">{row.name}</td>
                    <td className="py-3 capitalize text-slate-600">{row.role}</td>
                    <td className="py-3 text-slate-500">
                      {new Date(row.registeredOn).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900">System Overview</h2>
          {[
            { label: "Active Users", value: systemOverview.activeUsers ?? 0 },
            { label: "Total Resources", value: systemOverview.totalResources ?? 0 },
            {
              label: "AI Recommendations",
              value: systemOverview.aiRecommendations ?? 0
            }
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
            >
              <span className="text-sm text-slate-600">{item.label}</span>
              <span className="text-base font-bold text-slate-900">
                {item.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </RoleDashboardLayout>
  );
};

export default AdminDashboard;
