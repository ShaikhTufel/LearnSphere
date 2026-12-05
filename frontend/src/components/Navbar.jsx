import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  Layers,
  Users,
  LogOut,
  LogIn,
  UserPlus,
  Menu,
  X,
  ShieldCheck,
  Award
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isStudent, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `px-2.5 py-1.5 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      isActive
        ? 'bg-zinc-800 text-cyan-400 border border-zinc-700'
        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-base font-medium ${
      isActive
        ? 'bg-zinc-800 text-cyan-400'
        : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
    }`;

  return (
    <header className="bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo and Brand */}
          <div className="flex items-center min-w-0">
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-zinc-950 shadow-sm shadow-cyan-500/20 group-hover:brightness-110 transition shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="whitespace-nowrap">
                <span className="text-lg font-extrabold text-zinc-100 block leading-tight tracking-tight">
                  LearnSphere
                </span>
                <span className="text-[10px] font-mono text-cyan-400 font-semibold tracking-widest uppercase block leading-none mt-0.5">
                  DEV &amp; ACADEMIC PORTAL
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:ml-6 lg:flex lg:items-center lg:gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/courses" className={navLinkClass}>
                Browse Courses
              </NavLink>

              {/* Student Link */}
              {isAuthenticated && (
                <NavLink to="/my-courses" className={navLinkClass}>
                  My Courses
                </NavLink>
              )}

              {/* Admin Links */}
              {isAdmin && (
                <div className="flex items-center gap-1 pl-2 ml-1 border-l border-zinc-800">
                  <NavLink to="/admin/courses" className={navLinkClass} title="Course Management">
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <LayoutDashboard className="w-4 h-4 text-cyan-400 shrink-0" />
                      Course Mgmt
                    </span>
                  </NavLink>
                  <NavLink to="/admin/materials" className={navLinkClass} title="Learning Material Management">
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
                      Materials
                    </span>
                  </NavLink>
                  <NavLink to="/admin/enrollments" className={navLinkClass} title="Student Registration Overview">
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <Users className="w-4 h-4 text-cyan-400 shrink-0" />
                      Registrations
                    </span>
                  </NavLink>
                </div>
              )}
            </nav>
          </div>

          {/* Desktop Right Auth Section */}
          <div className="hidden lg:flex lg:items-center lg:gap-3 shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-sm font-semibold text-zinc-100 max-w-[150px] truncate">
                      {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.username}
                    </span>
                    {isAdmin ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-full shrink-0">
                        <ShieldCheck className="w-3 h-3 text-cyan-400" /> Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0">
                        <Award className="w-3 h-3 text-emerald-400" /> Student
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-zinc-400 block">
                    {user.student_id ? `ID: ${user.student_id}` : user.department || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-red-400 hover:bg-red-950/40 hover:border-red-500/30 rounded-md border border-zinc-800 bg-zinc-900 transition whitespace-nowrap shrink-0"
                  title="Log out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-zinc-400" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md shadow-xs transition whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-800 bg-zinc-950 px-4 pt-2 pb-4 space-y-1">
          <NavLink
            to="/"
            end
            className={mobileNavLinkClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            Learning Home
          </NavLink>
          <NavLink
            to="/courses"
            className={mobileNavLinkClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            Browse Courses
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/my-courses"
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              My Courses
            </NavLink>
          )}

          {isAdmin && (
            <div className="pt-2 border-t border-slate-200">
              <span className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Admin Management
              </span>
              <NavLink
                to="/admin/courses"
                className={mobileNavLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Course Management (CRUD)
              </NavLink>
              <NavLink
                to="/admin/materials"
                className={mobileNavLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Learning Materials (CRUD)
              </NavLink>
              <NavLink
                to="/admin/enrollments"
                className={mobileNavLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Student Registrations
              </NavLink>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="px-3 py-1">
                  <span className="text-sm font-semibold text-slate-800 block">
                    {user.first_name || user.username} ({user.role})
                  </span>
                  <span className="text-xs text-slate-500">{user.email}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md"
                >
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-indigo-900 rounded-md"
                >
                  <UserPlus className="w-4 h-4" /> Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
