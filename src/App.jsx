import { BrowserRouter as Router, useLocation } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/common/Footer";
import Navbar from "./components/common/Navbar";

const AppShell = () => {
  const { pathname } = useLocation();
  const isDashboardRoute = pathname.endsWith("-dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9fc] text-[#2d123f]">
      {!isDashboardRoute && <Navbar />}

      <main className="flex-1 min-h-[calc(100vh-80px)] w-full">
        <AppRoutes />
      </main>

      {!isDashboardRoute && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
