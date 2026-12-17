import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Map,
  Plus,
  Sparkles,
  User
} from "lucide-react";

import RoleDashboardLayout from "../../components/layouts/RoleDashboardLayout";
import {
  createDashboardTask,
  getStudentDashboard,
  toggleDashboardTask
} from "../../services/dashboardService";

const STUDENT_NAV = [
  { label: "Dashboard", to: "/student-dashboard", icon: LayoutDashboard },
  { label: "11th Streams", to: "/eleventh-groups", icon: GraduationCap },
  { label: "Career Roadmap", to: "/roadmap", icon: Map },
  { label: "Assessments", to: "/assessments", icon: Award },
  { label: "AI Recommendation", to: "/ai-tools/recommendation", icon: Sparkles },
  { label: "Courses", to: "/education", icon: BookOpen },
  { label: "Colleges", to: "/colleges", icon: Building2 },
  { label: "Exams", to: "/exams", icon: ClipboardList },
  { label: "Resources", to: "/resources", icon: Briefcase },
  { label: "Profile", to: "/profile", icon: User }
];

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const loadDashboard = () => {
    getStudentDashboard()
      .then((res) => setData(res?.data || null))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load student dashboard.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createDashboardTask({
      title: newTaskTitle.trim(),
      taskType: "task"
    });
    setNewTaskTitle("");
    loadDashboard();
  };

  const handleToggleTask = async (taskId) => {
    await toggleDashboardTask(taskId);
    loadDashboard();
  };

  const stats = data?.stats || {};
  const recommended = (data?.recommendedCareers || []).filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <RoleDashboardLayout
      roleLabel="Student Panel"
      sidebarGradient="linear-gradient(180deg, #4a044e 0%, #7e22ce 60%, #be185d 100%)"
      accentColor="#db2777"
      navItems={STUDENT_NAV}
      searchPlaceholder="Search careers, courses..."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {data?.student?.name || "Student"}
        </h1>
        <p className="text-sm text-slate-500">
          {data?.student?.grade || "10th / 11th Grade"} — Continue your learning journey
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
          { label: "Roadmaps in Progress", value: stats.roadmapsInProgress ?? 0, icon: Map },
          { label: "Assessments Completed", value: stats.assessmentsCompleted ?? 0, icon: Award },
          { label: "Courses Enrolled", value: stats.coursesEnrolled ?? 0, icon: BookOpen },
          { label: "Saved Careers", value: stats.savedCareers ?? 0, icon: Bookmark }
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
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Icon size={19} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress & Recommended */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">My Progress</h2>
            <button
              type="button"
              onClick={() => navigate("/assessments")}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 text-white cursor-pointer"
            >
              Take 10th Quiz
            </button>
          </div>
          <p className="text-sm text-slate-600 mb-2">
            Overall Progress: <strong>{data?.overallProgress ?? 0}%</strong>
          </p>
          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${data?.overallProgress ?? 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">
              Recommended For You
            </h2>
            <button
              type="button"
              onClick={() => navigate("/careers")}
              className="text-xs font-semibold text-blue-600 cursor-pointer"
            >
              View All
            </button>
          </div>
          {recommended.length === 0 ? (
            <p className="text-sm text-slate-500">
              Complete an assessment or explore careers to get recommendations.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recommended.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500">{item.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Continue Learning & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Continue Learning
          </h2>
          {(data?.continueLearning || []).length === 0 ? (
            <p className="text-sm text-slate-500">
              No active course progress yet. Explore 11th streams or degree courses.
            </p>
          ) : (
            <div className="space-y-3">
              {data.continueLearning.map((course) => (
                <div key={course.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between text-sm font-semibold mb-1.5">
                    <span>{course.title}</span>
                    <span className="text-blue-600">{course.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-teal-600"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Upcoming Tasks
          </h2>
          <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add study goal or quiz reminder..."
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={16} /> Add
            </button>
          </form>
          {(data?.upcomingTasks || []).length === 0 ? (
            <p className="text-sm text-slate-500">No tasks added yet.</p>
          ) : (
            <div className="space-y-2">
              {data.upcomingTasks.map((task) => (
                <button
                  type="button"
                  key={task._id}
                  onClick={() => handleToggleTask(task._id)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer"
                >
                  <span
                    className={`text-sm font-medium ${
                      task.status === "Completed"
                        ? "line-through text-slate-400"
                        : "text-slate-800"
                    }`}
                  >
                    {task.title}
                  </span>
                  <CheckCircle2
                    size={18}
                    className={
                      task.status === "Completed"
                        ? "text-emerald-600"
                        : "text-slate-300"
                    }
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Latest Notifications */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Bell size={18} className="text-blue-600" />
          Latest Notifications
        </h2>
        {(data?.latestNotifications || []).length === 0 ? (
          <p className="text-sm text-slate-500">No notifications yet.</p>
        ) : (
          <div className="space-y-2">
            {data.latestNotifications.map((note) => (
              <div
                key={note._id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-sm"
              >
                <span className="font-medium text-slate-800">{note.title}</span>
                <span className="text-xs text-slate-500">
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </RoleDashboardLayout>
  );
};

export default StudentDashboard;
