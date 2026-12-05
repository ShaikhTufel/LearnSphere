import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import {
  GraduationCap,
  BookOpen,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export default function CourseRegistrationPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [course, setCourse] = useState(null);
  const [coursesList, setCoursesList] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(courseId || '');
  const [remarks, setRemarks] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);

  // Load course details or all courses if no id
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        setError(null);
        if (selectedCourseId) {
          const data = await api.get(`/courses/${selectedCourseId}/`);
          setCourse(data);
        } else {
          const listData = await api.get('/courses/', { active_only: 'true' });
          const list = Array.isArray(listData) ? listData : listData.results || [];
          setCoursesList(list);
          if (list.length > 0) {
            setSelectedCourseId(list[0].id);
            setCourse(list[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load registration data:', err);
        setError('Unable to load course registration data.');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [selectedCourseId]);

  const handleCourseChange = async (e) => {
    const newId = e.target.value;
    setSelectedCourseId(newId);
    try {
      setLoading(true);
      const data = await api.get(`/courses/${newId}/`);
      setCourse(data);
    } catch (err) {
      setError('Failed to switch selected course.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/register-course/${selectedCourseId}` } });
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const result = await api.post('/enrollments/', {
        course: selectedCourseId,
        remarks: remarks.trim(),
      });
      setSuccessData(result);
    } catch (err) {
      console.error('Registration failed:', err);
      // Check for duplicate enrollment message from API
      const errorMsg =
        err.data?.detail ||
        (err.data?.non_field_errors && err.data.non_field_errors[0]) ||
        (err.data?.course && err.data.course[0]) ||
        err.message ||
        'Registration failed.';
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LoadingSpinner message="Preparing registration form..." />
      </div>
    );
  }

  // Success State View
  if (successData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-zinc-900 border border-emerald-500/30 rounded-2xl p-8 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
            <CheckCircle className="w-9 h-9" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-zinc-100 mb-1">
              Course Registration Confirmed!
            </h2>
            <p className="text-sm text-zinc-400">
              You have successfully enrolled in{' '}
              <strong className="text-zinc-100">
                [{course?.code}] {course?.title}
              </strong>
              .
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-left text-xs space-y-2 max-w-md mx-auto">
            <div className="flex justify-between">
              <span className="text-zinc-400">Student Name:</span>
              <span className="font-semibold text-zinc-200">
                {user?.first_name} {user?.last_name} ({user?.username})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Student ID:</span>
              <span className="font-semibold text-zinc-200">{user?.student_id || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Enrollment Status:</span>
              <span className="font-bold text-emerald-700 capitalize">{successData.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Registration Date:</span>
              <span className="text-zinc-200">
                {new Date(successData.enrolled_at || Date.now()).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-4">
            <Link
              to="/my-courses"
              className="px-5 py-2.5 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition flex items-center gap-2"
            >
              Go to My Courses <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/courses"
              className="px-4 py-2.5 text-sm font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition"
            >
              Browse More Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Link
          to={course ? `/courses/${course.id}` : '/courses'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight">
          Course Registration
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Review academic prerequisites, confirm your student identity, and finalize course enrollment.
        </p>
      </div>

      {error && (
        <AlertBanner
          type={error.toLowerCase().includes('already enrolled') ? 'warning' : 'error'}
          title={error.toLowerCase().includes('already enrolled') ? 'Already Enrolled' : 'Registration Error'}
          message={error}
        />
      )}

      {/* Selected Course Card */}
      {course && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="bg-gradient-to-br from-cyan-500 to-blue-600 text-zinc-950 text-xs font-bold px-2 py-0.5 rounded">
                {course.code}
              </span>
              <span className="text-xs font-semibold text-zinc-400">{course.department}</span>
            </div>
            {coursesList.length > 0 && (
              <select
                value={selectedCourseId}
                onChange={handleCourseChange}
                className="text-xs bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-300 font-medium"
              >
                {coursesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.code}] {c.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-zinc-100">{course.title}</h2>
            <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{course.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs text-zinc-400 pt-2 border-t border-zinc-800/80">
            <div>
              <span className="text-zinc-500 block">Instructor:</span>
              <strong className="text-zinc-200">{course.instructor_name}</strong>
            </div>
            <div>
              <span className="text-zinc-500 block">Duration:</span>
              <strong className="text-zinc-200">{course.duration_weeks} Weeks</strong>
            </div>
            <div>
              <span className="text-zinc-500 block">Availability:</span>
              <strong className="text-emerald-700 font-semibold">Seats Open</strong>
            </div>
          </div>
        </div>
      )}

      {/* Student Details Form */}
      <form onSubmit={handleRegister} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xs space-y-5">
        <h3 className="text-base font-bold text-zinc-100 border-b border-zinc-800/80 pb-3">
          Student Information Confirmation
        </h3>

        {isAuthenticated ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950 p-4 rounded-lg border border-zinc-800 text-xs">
            <div>
              <span className="text-zinc-500 block mb-0.5">Student Name:</span>
              <span className="font-bold text-zinc-200 text-sm">
                {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.username}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block mb-0.5">Student ID:</span>
              <span className="font-semibold text-zinc-200">{user.student_id || 'Not specified'}</span>
            </div>
            <div>
              <span className="text-zinc-500 block mb-0.5">Department:</span>
              <span className="font-semibold text-zinc-200">{user.department || 'General'}</span>
            </div>
            <div>
              <span className="text-zinc-500 block mb-0.5">Email:</span>
              <span className="font-semibold text-zinc-200">{user.email}</span>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            You must be logged in to register for courses. Click below to sign in or create a student account.
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
            Academic Remarks / Reason for Registration (Optional)
          </label>
          <textarea
            rows="3"
            placeholder="e.g. Enrolling to complete core computer science requirement for Spring 2026..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-zinc-950"
          />
        </div>

        <div className="pt-2 flex items-center justify-between">
          <Link
            to={course ? `/courses/${course.id}` : '/courses'}
            className="px-4 py-2 text-sm font-semibold text-zinc-400 hover:text-zinc-200"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? 'Registering...' : 'Confirm & Register'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
