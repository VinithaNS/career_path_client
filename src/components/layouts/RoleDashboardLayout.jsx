import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  GraduationCap,
  LogOut,
  Menu,
  Search,
  X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const RoleDashboardLayout = ({
  roleLabel,
  sidebarGradient,
  accentColor,
  navItems = [],
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  children
}) => {
  const { user, logout } = useAuth() || {};
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email
    : "User";

  const handleLogout = () => {
    logout?.();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-[#fdf9fc] text-[#2d123f]">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 text-white flex flex-col transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ background: sidebarGradient }}
      >
        <div className="px-5 py-5 flex items-center justify-between border-b border-white/10">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <GraduationCap size={20} />
            </div>
            <div>
              <div className="font-bold text-base leading-tight">CareerPath</div>
              <div className="text-[11px] text-white/75">{roleLabel}</div>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden text-white/80 hover:text-white"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to + item.label}
                to={item.to}
                end
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white/20 text-white shadow-sm"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {Icon && <Icon size={17} />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": accentColor }}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm"
                style={{ background: accentColor }}
              >
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-sm font-semibold text-slate-800">
                  {displayName}
                </div>
                <div className="text-xs text-slate-500 capitalize">
                  {user?.role || "member"}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default RoleDashboardLayout;
