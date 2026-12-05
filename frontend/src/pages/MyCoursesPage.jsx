import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  User,
  ArrowRight,
  Trash2,
  CheckCircle,
  ExternalLink,
  Layers
} from 'lucide-react';

export default function MyCoursesPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);

  // Modal State for dropping course
  const [dropTarget, setDropTarget] = useState(null);
  const [dropping, setDropping] = useState(false);

  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get('/enrollments/my-courses/');
      const list = Array.isArray(data) ? data : data.results || [];
      setEnrollments(list);
    } catch (err) {
      console.error('Failed to load My Courses:', err);
      setError(err.message || 'Unable to retrieve your registered courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const handleConfirmDrop = async () => {
    if (!dropTarget) return;
    try {
      setDropping(true);
      await api.delete(`/enrollments/${dropTarget.id}/`);
      setAlert({
        type: 'success',
        message: `Successfully dropped enrollment for ${dropTarget.course_details?.code || 'course'}.`,
      });
      setDropTarget(null);
      await fetchMyCourses();
    } catch (err) {
      console.error('Failed to drop course:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Could not drop this course. Please contact administrator.',
      });
    } finally {
      setDropping(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight">
            My Registered Courses
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Access your active semester courses, syllabus materials, and enrolled lectures.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition"
          >
            <BookOpen className="w-3.5 h-3.5" /> Register Another Course
          </Link>
        </div>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {error && <AlertBanner type="error" message={error} />}

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Retrieving your registered courses..." />
      ) : enrollments.length === 0 ? (
        <EmptyState
          title="No Registered Courses"
          description="You have not registered for any courses yet. Explore the course catalog to start your semester."
          icon={GraduationCap}
          actionText="Browse Available Courses"
          actionLink="/courses"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enr) => {
            const course = enr.course_details || {};
            return (
              <div
                key={enr.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="h-36 bg-slate-900 relative">
                    {course.thumbnail_url ? (
                      <img
                        src={course.thumbnail_url}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 to-indigo-950 flex items-center justify-center">
                        <span className="text-white/40 text-3xl font-bold">{course.code}</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="bg-indigo-900/90 text-white text-xs font-bold px-2 py-0.5 rounded shadow-xs">
                        {course.code}
                      </span>
                      <span className="bg-emerald-600 text-white text-xs font-semibold px-2 py-0.5 rounded shadow-xs capitalize">
                        {enr.status}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <h3 className="text-base font-bold text-zinc-100 line-clamp-2">
                      <Link to={`/courses/${course.id}`} className="hover:underline">
                        {course.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs text-zinc-400 pt-2 border-t border-zinc-800/80">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-zinc-500" />
                        <span className="truncate">{course.instructor_name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{course.duration_weeks} Weeks</span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Enrolled {new Date(enr.enrolled_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex-1 py-1.5 px-3 text-center text-xs font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition flex items-center justify-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" /> View Materials
                  </Link>
                  <button
                    onClick={() => setDropTarget(enr)}
                    className="py-1.5 px-2.5 text-xs font-medium text-zinc-400 hover:text-red-700 hover:bg-red-50 rounded-md border border-zinc-800 transition"
                    title="Drop Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Dropping Course */}
      <ConfirmModal
        isOpen={Boolean(dropTarget)}
        title="Drop Course Enrollment"
        message={`Are you sure you want to drop your registration in [${dropTarget?.course_details?.code}] ${dropTarget?.course_details?.title}? You will lose immediate access to this course's learning materials.`}
        confirmText="Yes, Drop Course"
        cancelText="Keep Course"
        isDestructive={true}
        isLoading={dropping}
        onConfirm={handleConfirmDrop}
        onCancel={() => setDropTarget(null)}
      />
    </div>
  );
}
