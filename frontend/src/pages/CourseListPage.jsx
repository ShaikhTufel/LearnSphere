import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { Search, Filter, RefreshCw } from 'lucide-react';

export default function CourseListPage() {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedDept, setSelectedDept] = useState('');

  const loadCourses = async (overrideSearch) => {
    try {
      setLoading(true);
      setError(null);
      const q = overrideSearch !== undefined ? overrideSearch : searchQuery;
      const params = {};
      if (q.trim()) params.search = q.trim();
      if (selectedDept) params.department = selectedDept;

      const data = await api.get('/courses/', params);
      const list = Array.isArray(data) ? data : data.results || [];
      setCourses(list);
    } catch (err) {
      console.error('Failed to load course list:', err);
      setError('Unable to fetch courses. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [selectedDept]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadCourses();
  };

  const departments = [
    'Computer Science',
    'Information Technology',
    'Cybersecurity',
    'Data Science',
    'Software Engineering',
    'Design & Media'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight">
            Course Catalog
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Browse all available courses, review syllabus modules, and enroll in seconds.
          </p>
        </div>
        <div className="text-xs font-mono font-semibold text-cyan-400 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-md self-start md:self-auto">
          TOTAL COURSES: {courses.length}
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by course code, title, instructor, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm text-zinc-100 bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 placeholder:text-zinc-500 transition"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-zinc-500 shrink-0" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full md:w-56 px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-zinc-200 font-medium"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedDept('');
              loadCourses('');
            }}
            title="Reset Filters"
            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg border border-zinc-800 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {/* Course Grid */}
      {loading ? (
        <LoadingSpinner message="Loading courses from database..." />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="We couldn't find any courses matching your search criteria or department filter."
          icon={BookOpen}
          actionText="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedDept('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} isEnrolled={course.is_enrolled} />
          ))}
        </div>
      )}
    </div>
  );
}
