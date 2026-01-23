import { Link, useNavigate, useLocation } from 'react-router-dom';
import { tokenUtils } from '../api';

import logo from '../assets/images/logo/logo.jpg';
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = tokenUtils.isAuthenticated();
  const user = tokenUtils.getUser();

  const handleLogout = () => {
    tokenUtils.removeToken();
    tokenUtils.removeUser();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gradient-to-r from-slate-800 to-slate-700 text-white shadow-xl border-b border-emerald-200/20">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            {/* Logo Image */}
            <img
              src={logo}
              alt="Local Event Finder Logo"
              className="h-14 w-auto rounded-sm"
            />

            <Link
              to={isAuthenticated ? "/dashboard" : "/"}
              className="text-xl font-bold font-sans hover:text-emerald-200 transition-colors"
            >
              Local Event Finder
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard')
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-200 hover:bg-slate-600 hover:text-emerald-200'
                    }`}
                >
                  Dashboard
                </Link>

                <Link
                  to="/create-event"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/create-event')
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-slate-200 hover:bg-green-600 hover:text-white'
                    }`}
                >
                  Create Event
                </Link>

                <Link
                  to="/my-events"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/my-events')
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-200 hover:bg-blue-600 hover:text-white'
                    }`}
                >
                  My Events
                </Link>

                {/* Admin Panel Link - Only show for admin users */}
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname.startsWith('/admin')
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-200 hover:bg-purple-600 hover:text-white'
                      }`}
                  >
                    Admin Panel
                  </Link>
                )}
                <div className="flex items-center space-x-3">
                  <span className="text-slate-200">
                    Welcome, {user?.username || 'User'}!
                  </span>
                  <button
                    onClick={handleLogout}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-md"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/login')
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-200 hover:bg-slate-600 hover:text-emerald-200'
                    }`}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/signup')
                    ? 'bg-emerald-700 text-white shadow-md'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                    }`}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;