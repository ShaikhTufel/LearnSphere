import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import MaterialCard from '../components/MaterialCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import {
  BookOpen,
  User,
  Clock,
  Users,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Edit2,
  Layers,
  GraduationCap,
  Calendar
} from 'lucide-react';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent, isAdmin } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCourseDetails() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.get(`/courses/${id}/`);
        setCourse(data);
      } catch (err) {
        console.error('Failed to load course details:', err);
        setError(err.message || 'Course not found or server error.');
      } finally {
        setLoading(false);
      }
    }
    fetchCourseDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Retrieving course details and learning materials..." />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <AlertBanner type="error" title="Unable to Load Course" message={error || 'Course not found.'} />
        <div className="mt-6 text-center">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-900 rounded-lg hover:bg-indigo-800 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Course Catalog
          </Link>
        </div>
      </div>
    );
  }

  const materials = course.materials || [];
  const enrolledCount = course.enrolled_count ?? 0;
  const capacity = course.capacity ?? 50;
  const isEnrolled = Boolean(course.is_enrolled);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Courses
        </Link>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <Link
              to={`/admin/courses/${course.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 rounded-md transition"
            >
              <Edit2 className="w-3.5 h-3.5 text-zinc-400" /> Edit Course Info
            </Link>
            <Link
              to={`/admin/materials?course=${course.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" /> Manage Materials
            </Link>
          </div>
        )}
      </div>

      {/* Main Course Hero Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Course Information Column */}
          <div className="lg:col-span-8 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-gradient-to-br from-cyan-500 to-blue-600 text-zinc-950 text-xs font-bold px-2.5 py-1 rounded-md">
                {course.code}
              </span>
              <span className="bg-zinc-800 text-zinc-200 text-xs font-semibold px-2.5 py-1 rounded-md">
                {course.department}
              </span>
              {course.is_active ? (
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-500/30 text-xs font-medium px-2 py-0.5 rounded">
                  Open for Registration
                </span>
              ) : (
                <span className="bg-zinc-800 text-zinc-400 text-xs font-medium px-2 py-0.5 rounded">
                  Registration Closed
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 leading-tight">
              {course.title}
            </h1>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                Course Description & Syllabus Outline
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>

            {/* Quick Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-800/80">
              <div>
                <span className="text-xs text-zinc-500 block mb-0.5">Lead Instructor</span>
                <span className="text-sm font-semibold text-zinc-200 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-zinc-500" />
                  {course.instructor_name}
                </span>
              </div>
              <div>
                <span className="text-xs text-zinc-500 block mb-0.5">Course Duration</span>
                <span className="text-sm font-semibold text-zinc-200 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" />
                  {course.duration_weeks} Weeks
                </span>
              </div>
              <div>
                <span className="text-xs text-zinc-500 block mb-0.5">Enrolled / Capacity</span>
                <span className="text-sm font-semibold text-zinc-200 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-zinc-500" />
                  {enrolledCount} / {capacity}
                </span>
              </div>
              <div>
                <span className="text-xs text-zinc-500 block mb-0.5">Materials Count</span>
                <span className="text-sm font-semibold text-zinc-200 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                  {materials.length} Items
                </span>
              </div>
            </div>
          </div>

          {/* Registration CTA & Thumbnail Column */}
          <div className="lg:col-span-4 bg-zinc-950 border-t lg:border-t-0 lg:border-l border-zinc-800 p-6 flex flex-col justify-between">
            {course.thumbnail_url && (
              <div className="rounded-xl overflow-hidden mb-6 h-48 bg-slate-900 border border-zinc-800">
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-zinc-100">Course Registration</h3>

              {isEnrolled ? (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-500/30 rounded-lg flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    You are currently registered in this course.
                  </div>
                  <Link
                    to="/my-courses"
                    className="w-full py-2.5 px-4 text-xs font-bold text-center block text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition"
                  >
                    Open in My Courses
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Student registration for the Spring 2026 semester is open. Instant confirmation upon submitting your registration.
                  </p>
                  <Link
                    to={`/register-course/${course.id}`}
                    className="w-full py-2.5 px-4 text-xs font-bold text-center flex items-center justify-center gap-1.5 text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition"
                  >
                    Register for this Course <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Learning Materials Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" /> Learning Materials & Course Resources
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Lecture slides, video tutorials, summary notes, and knowledge checks provided by instructor.
            </p>
          </div>
          <span className="text-xs font-semibold text-zinc-400 bg-zinc-800 px-2.5 py-1 rounded">
            {materials.length} Available
          </span>
        </div>

        {materials.length === 0 ? (
          <EmptyState
            title="No Learning Materials Published Yet"
            description="The instructor has not uploaded syllabus materials or videos for this course yet."
            icon={BookOpen}
          />
        ) : (
          <div className="space-y-3">
            {materials.map((mat) => (
              <MaterialCard key={mat.id} material={mat} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
