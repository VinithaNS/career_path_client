import { useState, useContext, useEffect, useRef } from "react";

import { NavLink, Link, useLocation } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import { getDashboardPathForRole } from "../../utils/roleRedirect";

import "./Navbar.css";
export default function Navbar() {
  const { user, logout } = useContext(AuthContext) || {};
  const location = useLocation();
  const [menuState, setMenuState] = useState({
    pathname: "",
    mobile: false,
    desktop: null,
    submenu: null
  });
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef(null);

  const isSamePath = menuState.pathname === location.pathname;
  const mobileMenuOpen = isSamePath ? menuState.mobile : false;
  const desktopMenu = isSamePath ? menuState.desktop : null;
  const mobileSubmenu = isSamePath ? menuState.submenu : null;

  const setMobileMenuOpen = (mobile) =>
    setMenuState((prev) => ({
      ...(prev.pathname === location.pathname
        ? prev
        : { desktop: null, submenu: null }),
      pathname: location.pathname,
      mobile
    }));

  const setDesktopMenu = (desktop) =>
    setMenuState((prev) => ({
      ...(prev.pathname === location.pathname
        ? prev
        : { mobile: false, submenu: null }),
      pathname: location.pathname,
      desktop
    }));

  const setMobileSubmenu = (submenu) =>
    setMenuState((prev) => ({
      ...(prev.pathname === location.pathname
        ? prev
        : { mobile: false, desktop: null }),
      pathname: location.pathname,
      submenu
    }));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuState((prev) => ({ ...prev, desktop: null }));
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuState((prev) => ({ ...prev, desktop: null, mobile: false }));
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  const menuData = {
    streams: {
      title: "Streams & Diplomas",
      headerTag: "POST-10TH PATHWAYS",
      items: [
        {
          to: "/eleventh-groups",
          label: "11th & 12th Grade Streams",
          desc: "Bio-Maths, Computer Science, Pure Science & Commerce",
          icon: "🎒",
          badge: "Popular"
        },
        {
          to: "/diploma-courses",
          label: "Polytechnic Diploma Courses",
          desc: "Applied Engineering and Lateral Entry pathways",
          icon: "⚙️"
        }
      ]
    },
    degrees: {
      title: "Colleges & Degrees",
      headerTag: "HIGHER EDUCATION",
      items: [
        {
          to: "/education",
          label: "All Degree Programs",
          desc: "Undergraduate degrees, durations & eligibility",
          icon: "🎓",
          badge: "Degrees"
        },
        {
          to: "/colleges",
          label: "Colleges Directory",
          desc: "Government, autonomous, and affiliated institutions",
          icon: "🏛️"
        },
        {
          to: "/departments",
          label: "Academic Departments",
          desc: "Engineering, medical, and applied science domains",
          icon: "🏢"
        }
      ]
    },
    careers: {
      title: "Career Hub & Roadmaps",
      headerTag: "CAREER & ROADMAPS",
      items: [
        {
          to: "/careers",
          label: "Explore Careers",
          desc: "Requirements, job roles, salary ranges, and market scope",
          icon: "💼",
          badge: "500+ Roles"
        },
        {
          to: "/roadmap",
          label: "Career Roadmaps",
          desc: "Structured learning milestones and preparation stages",
          icon: "🗺️"
        },
        {
          to: "/top-companies",
          label: "Hiring Companies",
          desc: "Top recruiters and industry leaders",
          icon: "🏢"
        }
      ]
    }
  };

  return (
    <>
      {/* Lavender Aesthetic Navbar */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "bg-[#f5eefd]/95 backdrop-blur-md shadow-md shadow-purple-900/5 border-b border-[#e5d4f7]"
            : "bg-[#faf5ff] border-b border-[#eee1fc]"
        }`}
      >
        <div
          ref={navRef}
          className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4"
        >
          {/* Logo with Soft Lavender Gradient */}
          <Link
            to="/"
            className="flex items-center gap-3 select-none flex-shrink-0 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-md shadow-purple-500/25 group-hover:scale-105 transition-transform duration-200">
              <svg
                className="w-5 h-5 transform group-hover:rotate-6 transition-transform duration-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div className="flex flex-col whitespace-nowrap">
              <span className="text-xl font-black tracking-tight text-[#3b0764] leading-none">
                Career<span className="text-purple-600">Path</span>
              </span>
              <span className="text-[9px] font-bold text-purple-400 tracking-widest uppercase mt-1">
                Guidance Portal
              </span>
            </div>
          </Link>

          {/* Desktop Single-Line Lavender Navigation */}
          <nav className="hidden xl:flex items-center gap-1.5 font-bold text-[13px] text-[#4c1d95] whitespace-nowrap flex-shrink-0">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition whitespace-nowrap ${
                  isActive
                    ? "text-purple-800 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`
              }
            >
              Home
            </NavLink>

            {/* Dropdown 1: Streams & Diplomas */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setDesktopMenu(desktopMenu === "streams" ? null : "streams")
                }
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                  desktopMenu === "streams"
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`}
              >
                <span>Streams & Diplomas</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    desktopMenu === "streams"
                      ? "rotate-180 text-purple-700"
                      : "text-purple-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {desktopMenu === "streams" && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-80 bg-white rounded-2xl shadow-xl shadow-purple-900/10 border border-purple-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-t border-l border-purple-100 rotate-45" />

                  <div className="px-3 pt-2 pb-1.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-purple-600">
                      {menuData.streams.headerTag}
                    </p>
                  </div>
                  <div className="space-y-1">
                    {menuData.streams.items.map((item, idx) => (
                      <Link
                        key={idx}
                        to={item.to}
                        onClick={() => setDesktopMenu(null)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-purple-50 transition group"
                      >
                        <span className="text-lg p-1.5 bg-purple-50/70 border border-purple-100 rounded-lg group-hover:scale-105 transition-transform">
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800 group-hover:text-purple-700 truncate">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.5 rounded">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown 2: Colleges & Degrees */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setDesktopMenu(desktopMenu === "degrees" ? null : "degrees")
                }
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                  desktopMenu === "degrees"
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`}
              >
                <span>Colleges & Degrees</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    desktopMenu === "degrees"
                      ? "rotate-180 text-purple-700"
                      : "text-purple-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {desktopMenu === "degrees" && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-80 bg-white rounded-2xl shadow-xl shadow-purple-900/10 border border-purple-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-t border-l border-purple-100 rotate-45" />

                  <div className="px-3 pt-2 pb-1.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-purple-600">
                      {menuData.degrees.headerTag}
                    </p>
                  </div>
                  <div className="space-y-1">
                    {menuData.degrees.items.map((item, idx) => (
                      <Link
                        key={idx}
                        to={item.to}
                        onClick={() => setDesktopMenu(null)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-purple-50 transition group"
                      >
                        <span className="text-lg p-1.5 bg-purple-50/70 border border-purple-100 rounded-lg group-hover:scale-105 transition-transform">
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800 group-hover:text-purple-700 truncate">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.5 rounded">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown 3: Career Hub */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setDesktopMenu(desktopMenu === "careers" ? null : "careers")
                }
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
                  desktopMenu === "careers"
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`}
              >
                <span>Career Hub</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    desktopMenu === "careers"
                      ? "rotate-180 text-purple-700"
                      : "text-purple-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {desktopMenu === "careers" && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-80 bg-white rounded-2xl shadow-xl shadow-purple-900/10 border border-purple-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-t border-l border-purple-100 rotate-45" />

                  <div className="px-3 pt-2 pb-1.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-purple-600">
                      {menuData.careers.headerTag}
                    </p>
                  </div>
                  <div className="space-y-1">
                    {menuData.careers.items.map((item, idx) => (
                      <Link
                        key={idx}
                        to={item.to}
                        onClick={() => setDesktopMenu(null)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-purple-50 transition group"
                      >
                        <span className="text-lg p-1.5 bg-purple-50/70 border border-purple-100 rounded-lg group-hover:scale-105 transition-transform">
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-800 group-hover:text-purple-700 truncate">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] bg-purple-100 text-purple-700 font-extrabold px-1.5 py-0.5 rounded">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/exams"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition whitespace-nowrap ${
                  isActive
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`
              }
            >
              Govt Exams
            </NavLink>

            <NavLink
              to="/assessments"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`
              }
            >
              <span>Assessments</span>
              <span className="text-[9px] bg-purple-600 text-white font-extrabold px-1.5 py-0.5 rounded-full shadow-sm">
                AI
              </span>
            </NavLink>

            <NavLink
              to="/resources"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl transition whitespace-nowrap ${
                  isActive
                    ? "text-purple-900 bg-purple-200/75 shadow-sm"
                    : "hover:text-purple-900 hover:bg-purple-100/70"
                }`
              }
            >
              Resources
            </NavLink>
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden xl:flex items-center gap-2.5 flex-shrink-0 whitespace-nowrap">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getDashboardPathForRole(user.role)}
                  className="py-1.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-900 hover:bg-indigo-100 transition"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[11px] uppercase font-bold">
                    {user.firstName ? user.firstName[0] : "U"}
                  </div>
                  <span>{user.firstName || "Profile"}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-bold text-red-600 hover:text-red-700 px-2 py-1.5 cursor-pointer transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-[#4c1d95] hover:bg-purple-100/70 rounded-xl transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md shadow-purple-500/20 transition"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Trigger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="xl:hidden p-2 rounded-xl bg-purple-100 border border-purple-200 text-purple-800 hover:bg-purple-200 transition cursor-pointer"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* ========================================================
          MOBILE DRAWER & SUBMENU TRANSITIONS
          ======================================================== */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-purple-950/40 backdrop-blur-sm z-50 xl:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-[#faf5ff] text-slate-800 z-50 shadow-2xl flex flex-col justify-between transform transition-transform duration-250 ease-out xl:hidden ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-16 px-5 border-b border-purple-100 flex items-center justify-between bg-white">
          {mobileSubmenu ? (
            <button
              type="button"
              onClick={() => setMobileSubmenu(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              <span>Back to Menu</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs">
                CP
              </div>
              <span className="font-bold text-[#3b0764] text-base">
                Navigation
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-purple-400 hover:text-purple-700 hover:bg-purple-100 transition cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {mobileSubmenu ? (
            <div className="space-y-2">
              <div className="px-1 py-1">
                <h3 className="text-sm font-extrabold text-[#3b0764]">
                  {menuData[mobileSubmenu].title}
                </h3>
              </div>
              {menuData[mobileSubmenu].items.map((item, idx) => (
                <Link
                  key={idx}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white border border-purple-100 hover:bg-purple-50 transition"
                >
                  <span className="text-lg">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {item.desc}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `flex items-center justify-between p-3 rounded-xl text-sm font-bold transition ${
                    isActive
                      ? "bg-purple-200/70 text-purple-900"
                      : "text-[#4c1d95] hover:bg-purple-100/50"
                  }`
                }
              >
                <span>🏠 Home</span>
                <span className="text-purple-300">→</span>
              </NavLink>

              <button
                type="button"
                onClick={() => setMobileSubmenu("streams")}
                className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold text-[#4c1d95] hover:bg-purple-100/50 cursor-pointer"
              >
                <span>🎒 Streams & Diplomas</span>
                <span className="text-xs text-purple-600 font-extrabold">
                  Explore →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileSubmenu("degrees")}
                className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold text-[#4c1d95] hover:bg-purple-100/50 cursor-pointer"
              >
                <span>🎓 Colleges & Degrees</span>
                <span className="text-xs text-purple-600 font-extrabold">
                  Explore →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileSubmenu("careers")}
                className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold text-[#4c1d95] hover:bg-purple-100/50 cursor-pointer"
              >
                <span>💼 Career Hub</span>
                <span className="text-xs text-purple-600 font-extrabold">
                  Explore →
                </span>
              </button>

              <div className="my-2 border-t border-purple-200/60" />

              <NavLink
                to="/exams"
                className={({ isActive }) =>
                  `flex items-center justify-between p-3 rounded-xl text-sm font-bold transition ${
                    isActive
                      ? "bg-purple-200/70 text-purple-900"
                      : "text-[#4c1d95] hover:bg-purple-100/50"
                  }`
                }
              >
                <span>📝 Govt Exams</span>
                <span className="text-purple-300">→</span>
              </NavLink>

              <NavLink
                to="/assessments"
                className={({ isActive }) =>
                  `flex items-center justify-between p-3 rounded-xl text-sm font-bold transition ${
                    isActive
                      ? "bg-purple-200/70 text-purple-900"
                      : "text-[#4c1d95] hover:bg-purple-100/50"
                  }`
                }
              >
                <span>🧠 Skill Assessments</span>
                <span className="text-[10px] bg-purple-600 text-white font-extrabold px-1.5 py-0.5 rounded-full">
                  AI
                </span>
              </NavLink>

              <NavLink
                to="/resources"
                className={({ isActive }) =>
                  `flex items-center justify-between p-3 rounded-xl text-sm font-bold transition ${
                    isActive
                      ? "bg-purple-200/70 text-purple-900"
                      : "text-[#4c1d95] hover:bg-purple-100/50"
                  }`
                }
              >
                <span>📚 Study Resources</span>
                <span className="text-purple-300">→</span>
              </NavLink>
            </div>
          )}
        </div>

        {/* Drawer Footer Profile Area */}
        <div className="p-4 border-t border-purple-100 bg-white">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                  {user.firstName ? user.firstName[0] : "U"}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {user.firstName
                      ? `${user.firstName} ${user.lastName || ""}`
                      : "Student Profile"}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {user.email}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Link
                  to={getDashboardPathForRole(user.role)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-bold hover:bg-indigo-100 transition"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="py-2 text-center rounded-lg border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 transition cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-center rounded-lg border border-purple-200 bg-purple-50 text-[#4c1d95] text-xs font-bold hover:bg-purple-100 transition"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-center rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
