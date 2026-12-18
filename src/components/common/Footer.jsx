import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-auto w-full bg-gradient-to-r from-slate-950 via-purple-950 to-indigo-950 text-slate-300 border-t border-purple-900/40 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        {/* Brand Column */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              CP
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              Career<span className="text-purple-400">Path</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Guiding students through personalized educational streams,
            accredited colleges, structured career roadmaps, and AI skill
            assessments.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-300 mb-4">
            Quick Navigation
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link to="/" className="hover:text-purple-300 transition">
                Home Dashboard
              </Link>
            </li>
            <li>
              <Link
                to="/eleventh-groups"
                className="hover:text-purple-300 transition"
              >
                11th Grade Streams
              </Link>
            </li>
            <li>
              <Link
                to="/education"
                className="hover:text-purple-300 transition"
              >
                Degree Programs
              </Link>
            </li>
            <li>
              <Link to="/careers" className="hover:text-purple-300 transition">
                Career Directory
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources & Tools */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-300 mb-4">
            Prep & Tools
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link to="/roadmap" className="hover:text-purple-300 transition">
                Interactive Roadmaps
              </Link>
            </li>
            <li>
              <Link to="/exams" className="hover:text-purple-300 transition">
                Government Exams
              </Link>
            </li>
            <li>
              <Link
                to="/assessments"
                className="hover:text-purple-300 transition"
              >
                Skill Assessments
              </Link>
            </li>
            <li>
              <Link
                to="/resources"
                className="hover:text-purple-300 transition"
              >
                Study Handbooks
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-300 mb-4">
            Contact Support
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              Email:{" "}
              <a
                href="mailto:vinithaneyashree0738@gmail.com"
                className="text-purple-300 hover:underline"
              >
                vinithaneyashree0738@gmail.com
              </a>
            </li>
            <li>
              Phone:{" "}
              <a
                href="tel:+919626597049"
                className="text-purple-300 hover:underline"
              >
                +91 9626597049
              </a>
              {", "}
              <a
                href="tel:+918438265081"
                className="text-purple-300 hover:underline"
              >
                +91 8438265081
              </a>
            </li>
            <li>Location: Coimbatore, Tamil Nadu, India</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-purple-900/30 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
        <p>© 2026 CareerPath Education Ecosystem. All rights reserved.</p>
        <div className="flex gap-6">
          <span className="hover:text-purple-300 cursor-pointer transition">
            Privacy Policy
          </span>
          <span className="hover:text-purple-300 cursor-pointer transition">
            Terms of Service
          </span>
        </div>
      </div>
    </footer>
  );
}
