import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const dashboardPath = user?.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:bg-slate-900/80 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-xl font-bold text-brand-700 dark:text-brand-300">
          Exam<span className="text-slate-800 dark:text-white">Sphere</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to={dashboardPath} className="text-sm font-medium hover:text-brand-600">
                Dashboard
              </Link>
              <Link to="/profile" className="text-sm font-medium hover:text-brand-600">
                Profile
              </Link>
              <button onClick={handleLogout} className="btn-secondary !py-1.5 !px-4 text-sm">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium hover:text-brand-600">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !py-1.5 !px-4 text-sm">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
