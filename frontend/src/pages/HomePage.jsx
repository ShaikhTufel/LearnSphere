import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import {
  BookOpen,
  Users,
  Layers,
  ArrowRight,
  Search,
  Terminal,
  Cpu,
  ShieldCheck
} from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [activeDept, setActiveDept] = useState('All');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await api.get('/courses/', { active_only: 'true' });
        const list = Array.isArray(data) ? data : data.results || [];
        setCourses(list);
      } catch (err) {
        console.error('Failed to load courses on home page:', err);
        setError('Unable to load latest courses. Please verify the backend service is running.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalCourses = courses.length;
  const totalMaterials = courses.reduce((acc, c) => acc + (c.materials_count || 0), 0);
  const totalSeats = courses.reduce((acc, c) => acc + (c.capacity || 0), 0);
  const departments = ['All', ...Array.from(new Set(courses.map((c) => c.department).filter(Boolean)))];

  const filteredCourses =
    activeDept === 'All'
      ? courses
      : courses.filter((c) => c.department === activeDept);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/courses?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/courses');
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section with Tech Grid & Cyan Glow */}
      <section className="relative bg-zinc-950 bg-tech-grid border-b border-zinc-800 py-14 md:py-20 overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[650px] h-[280px] bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-cyan-400 text-xs font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>LEARNSPHERE • {totalCourses || 15} LIVE COURSES AVAILABLE</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-zinc-50 tracking-tight leading-[1.1]">
              Master Modern Tech &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Academic Engineering
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl">
              Structured courses, verified syllabus modules, and hands-on learning paths built for
              focused students, developers, and faculty.
            </p>

            {/* Command-Style Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search courses (e.g. Python, React, Cybersecurity)..."
                  className="w-full pl-10 pr-4 py-3 text-sm text-zinc-100 bg-zinc-900/90 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 placeholder:text-zinc-500"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition shrink-0"
              >
                Explore Catalog <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Secondary CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isAuthenticated ? (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-md transition"
                >
                  Create Student Account
                </Link>
              ) : isAdmin ? (
                <Link
                  to="/admin/courses"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 rounded-md transition"
                >
                  <ShieldCheck className="w-4 h-4" /> Open Admin Console
                </Link>
              ) : (
                <Link
                  to="/my-courses"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-md transition"
                >
                  Go to My Courses
                </Link>
              )}
            </div>
          </div>

          {/* 4-Card Bento Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span>ACTIVE COURSES</span>
                <BookOpen className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-zinc-100">{totalCourses}</div>
              <p className="text-xs text-zinc-500 mt-1">Open for enrollment</p>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span>DEPARTMENTS</span>
                <Cpu className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-zinc-100">
                {Math.max(departments.length - 1, 0)}
              </div>
              <p className="text-xs text-zinc-500 mt-1">Specialized tracks</p>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span>LEARNING MODULES</span>
                <Layers className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-zinc-100">{totalMaterials}</div>
              <p className="text-xs text-zinc-500 mt-1">Docs, videos &amp; labs</p>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span>TOTAL CAPACITY</span>
                <Users className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-zinc-100">{totalSeats}</div>
              <p className="text-xs text-zinc-500 mt-1">Cohort seats available</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section with Department Pills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              <Terminal className="w-3.5 h-3.5" /> Curriculum Directory
            </div>
            <h2 className="text-2xl font-black text-zinc-100 tracking-tight">Featured Courses</h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
          >
            View all {totalCourses} courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Department Filter Pills */}
        {departments.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setActiveDept(dept)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
                  activeDept === dept
                    ? 'bg-cyan-400 text-zinc-950 border-cyan-400 font-bold'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        )}

        {error && <AlertBanner type="error" message={error} className="mb-6" />}

        {loading ? (
          <LoadingSpinner message="Fetching available courses..." />
        ) : filteredCourses.length === 0 ? (
          <div className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 text-center text-zinc-400 text-sm">
            No courses found in this department.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.slice(0, 6).map((course) => (
              <CourseCard key={course.id} course={course} isEnrolled={course.is_enrolled} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
