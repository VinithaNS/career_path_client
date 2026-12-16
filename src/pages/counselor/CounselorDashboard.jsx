import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  LayoutDashboard,
  Plus,
  User,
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
import {
  createCounselingSession,
  getCounselorDashboard
} from "../../services/dashboardService";

const CONCERN_COLORS = ["#7c3aed", "#0d9488", "#2563eb", "#f59e0b", "#64748b"];

const COUNSELOR_NAV = [
  { label: "Dashboard", to: "/counselor-dashboard", icon: LayoutDashboard },
  { label: "My Sessions", to: "/counselor-dashboard", icon: Calendar },
  { label: "Career Guidance", to: "/careers", icon: Compass },
  { label: "Assessments", to: "/assessments", icon: Award },
  { label: "Resources", to: "/resources", icon: BookOpen },
  { label: "Profile", to: "/profile", icon: User }
];

const CounselorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sessionForm, setSessionForm] = useState({
    studentName: "",
    topic: "",
    concernCategory: "Stream Selection"
  });

  const loadDashboard = () => {
    getCounselorDashboard()
      .then((res) => setData(res?.data || null))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load counselor dashboard.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleAddSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.studentName.trim() || !sessionForm.topic.trim()) return;
    await createCounselingSession(sessionForm);
    setSessionForm({
      studentName: "",
      topic: "",
      concernCategory: "Stream Selection"
    });
    loadDashboard();
  };

  const stats = data?.stats || {};
  const recentSessions = (data?.recentSessions || []).filter((s) =>
    s.studentName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleDashboardLayout
      roleLabel="Counselor Panel"
      sidebarGradient="linear-gradient(180deg, #2e1065 0%, #1e1b4b 100%)"
      accentColor="#7c3aed"
      navItems={COUNSELOR_NAV}
      searchPlaceholder="Search students, sessions..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage counseling sessions, student concerns, and follow-ups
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
          { label: "Assigned Students", value: stats.assignedStudents ?? 0, icon: Users },
          { label: "Sessions This Month", value: stats.sessionsThisMonth ?? 0, icon: Calendar },
          { label: "Pending Follow-ups", value: stats.pendingFollowUps ?? 0, icon: Compass },
          { label: "Reports Generated", value: stats.reportsGenerated ?? 0, icon: FileText }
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
                  {loading ? "..." : card.value}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Icon size={19} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sessions Chart & Add Session */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Sessions Overview
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.sessionsOverview || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="Completed" stroke="#7c3aed" strokeWidth={2} />
                <Line type="monotone" dataKey="Scheduled" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Schedule Counseling Session
          </h2>
          <form onSubmit={handleAddSession} className="space-y-2.5 mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={sessionForm.studentName}
                onChange={(e) =>
                  setSessionForm((prev) => ({ ...prev, studentName: e.target.value }))
                }
                placeholder="Student name"
                className="px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
              <select
                value={sessionForm.concernCategory}
                onChange={(e) =>
                  setSessionForm((prev) => ({ ...prev, concernCategory: e.target.value }))
                }
                className="px-3 py-2 text-sm rounded-xl border border-slate-200"
              >
                <option value="Stream Selection">Stream Selection</option>
                <option value="Career Confusion">Career Confusion</option>
                <option value="Exam Stress">Exam Stress</option>
                <option value="Low Motivation">Low Motivation</option>
                <option value="Others">Others</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={sessionForm.topic}
                onChange={(e) =>
                  setSessionForm((prev) => ({ ...prev, topic: e.target.value }))
                }
                placeholder="Session topic (e.g. 11th Science vs Diploma)"
                className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-violet-700 text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </form>

          {recentSessions.length === 0 ? (
            <p className="text-sm text-slate-500">No sessions recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((s) => (
                <div
                  key={s._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{s.studentName}</span>
                    <span className="ml-2 text-xs text-slate-500">{s.topic}</span>
                  </div>
                  <span className="text-xs font-semibold text-violet-700">
                    {s.sessionStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Student Concerns & Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Student Concerns
          </h2>
          {(data?.studentConcerns || []).length === 0 ? (
            <p className="text-sm text-slate-500">No session concern data yet.</p>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.studentConcerns}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                  >
                    {data.studentConcerns.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CONCERN_COLORS[idx % CONCERN_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Upcoming Follow-ups
          </h2>
          {(data?.upcomingFollowUps || []).length === 0 ? (
            <p className="text-sm text-slate-500">No pending follow-ups.</p>
          ) : (
            <div className="space-y-2">
              {data.upcomingFollowUps.map((f) => (
                <div
                  key={f._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-sm"
                >
                  <span className="font-medium text-slate-800">
                    {f.studentName} — {f.topic}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(f.scheduledAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </RoleDashboardLayout>
  );
};

export default CounselorDashboard;
