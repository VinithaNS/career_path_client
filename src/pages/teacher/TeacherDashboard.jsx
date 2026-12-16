import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  CheckSquare,
  ClipboardList,
  LayoutDashboard,
  Plus,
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
import {
  createDashboardTask,
  getTeacherDashboard
} from "../../services/dashboardService";

const TEACHER_NAV = [
  { label: "Dashboard", to: "/teacher-dashboard", icon: LayoutDashboard },
  { label: "My Students", to: "/teacher-dashboard", icon: Users },
  { label: "Assessments", to: "/assessments", icon: Award },
  { label: "Progress Reports", to: "/roadmap", icon: TrendingUp },
  { label: "Resources", to: "/resources", icon: BookOpen },
  { label: "Profile", to: "/profile", icon: User }
];

const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [assignmentTitle, setAssignmentTitle] = useState("");

  const loadDashboard = () => {
    getTeacherDashboard()
      .then((res) => setData(res?.data || null))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load teacher dashboard.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) return;
    await createDashboardTask({
      title: assignmentTitle.trim(),
      taskType: "assignment"
    });
    setAssignmentTitle("");
    loadDashboard();
  };

  const stats = data?.stats || {};
  const students = (data?.students || []).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleDashboardLayout
      roleLabel="Teacher Panel"
      sidebarGradient="linear-gradient(180deg, #451a03 0%, #78350f 100%)"
      accentColor="#d97706"
      navItems={TEACHER_NAV}
      searchPlaceholder="Search students, classes..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Track assigned classes, assignments, and student career readiness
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
          { label: "My Classes", value: stats.myClasses ?? 0, icon: BookOpen },
          { label: "My Students", value: stats.myStudents ?? 0, icon: Users },
          { label: "Pending Tasks", value: stats.pendingTasks ?? 0, icon: CheckSquare },
          { label: "Assessments Created", value: stats.assessmentsCreated ?? 0, icon: ClipboardList }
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
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Icon size={19} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart & Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Student Progress Overview
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.classOverview || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="className" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="progress" fill="#d97706" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Recent Assignments
          </h2>
          <form onSubmit={handleAddAssignment} className="flex gap-2 mb-4">
            <input
              type="text"
              value={assignmentTitle}
              onChange={(e) => setAssignmentTitle(e.target.value)}
              placeholder="Assign career survey or aptitude set..."
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={16} /> Add
            </button>
          </form>
          {(data?.recentAssignments || []).length === 0 ? (
            <p className="text-sm text-slate-500">No assignments created yet.</p>
          ) : (
            <div className="space-y-2">
              {data.recentAssignments.map((item) => (
                <div
                  key={item._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-sm"
                >
                  <span className="font-medium text-slate-800">{item.title}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3">My Students</h2>
        {students.length === 0 ? (
          <p className="text-sm text-slate-500">No students assigned yet.</p>
        ) : (
          <div className="space-y-2">
            {students.map((student) => (
              <div
                key={student.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-800">{student.name}</span>
                  <span className="ml-3 text-xs text-slate-500">{student.className}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-700">{student.progress}%</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    {student.rating}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </RoleDashboardLayout>
  );
};

export default TeacherDashboard;
