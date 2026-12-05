import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import {
  LayoutDashboard,
  Plus,
  Search,
  Edit2,
  Trash2,
  Layers,
  Users,
  Eye,
  CheckCircle,
  XCircle,
  BookOpen
} from 'lucide-react';

export default function CourseManagementPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get('/courses/');
      const list = Array.isArray(data) ? data : data.results || [];
      setCourses(list);
    } catch (err) {
      console.error('Failed to load courses for management:', err);
      setError(err.message || 'Unable to retrieve courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/courses/${deleteTarget.id}/`);
      setAlert({
        type: 'success',
        message: `Course [${deleteTarget.code}] ${deleteTarget.title} deleted successfully.`,
      });
      setDeleteTarget(null);
      await fetchCourses();
    } catch (err) {
      console.error('Failed to delete course:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Failed to delete course. It may have existing enrollments.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (course) => {
    try {
      setTogglingId(course.id);
      const updated = await api.patch(`/courses/${course.id}/`, {
        is_active: !course.is_active,
      });
      setCourses((prev) =>
        prev.map((item) => (item.id === course.id ? { ...item, is_active: updated.is_active } : item))
      );
      setAlert({
        type: 'success',
        message: `Course [${course.code}] marked as ${updated.is_active ? 'Active' : 'Inactive'}.`,
      });
    } catch (err) {
      console.error('Failed to toggle course status:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Unable to update course status.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const departments = Array.from(new Set(courses.map((c) => c.department).filter(Boolean))).sort();

  const filteredCourses = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q) ||
      c.instructor_name.toLowerCase().includes(q);
    const matchesDept = departmentFilter ? c.department === departmentFilter : true;
    const matchesStatus =
      statusFilter === 'active'
        ? c.is_active
        : statusFilter === 'inactive'
          ? !c.is_active
          : true;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded">
              Module 1: Course Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight mt-1">
            Course Management Portal
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Full administrative CRUD control over college courses, capacities, and active availability.
          </p>
        </div>

        <Link
          to="/admin/courses/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Course
        </Link>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {error && <AlertBanner type="error" message={error} />}

      {/* Filter / Search Bar */}
      <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 shadow-xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by code, title, instructor, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-zinc-950"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <span className="text-xs font-semibold text-zinc-400 ml-1">
            Showing {filteredCourses.length} of {courses.length} courses
          </span>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading course management records..." />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="There are no courses matching your query. Click below to add a new course."
          icon={BookOpen}
          actionText="Add Course"
          actionLink="/admin/courses/add"
        />
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Course Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Instructor</th>
                  <th className="py-3 px-4 text-center">Duration</th>
                  <th className="py-3 px-4 text-center">Enrolled / Cap</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 text-zinc-300">
                {filteredCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-800/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-100 whitespace-nowrap">
                      <span className="bg-zinc-800 px-2 py-0.5 rounded text-cyan-400">
                        {c.code}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-zinc-100 max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">{c.department}</td>
                    <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                      {c.instructor_name}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {c.duration_weeks} wks
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className="font-semibold text-zinc-200">
                        {c.enrolled_count ?? 0}
                      </span>{' '}
                      / {c.capacity ?? 50}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        disabled={togglingId === c.id}
                        onClick={() => handleToggleStatus(c)}
                        title="Click to toggle Active/Inactive status"
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer disabled:opacity-50 ${
                          c.is_active
                            ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/30 hover:bg-emerald-100'
                            : 'text-zinc-400 bg-zinc-800 border-zinc-800 hover:bg-zinc-700'
                        }`}
                      >
                        {c.is_active ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-600" /> Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-zinc-500" /> Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/courses/${c.id}`}
                          className="p-1.5 text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800 rounded transition"
                          title="View Course Page"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/materials?course=${c.id}`}
                          className="p-1.5 text-zinc-400 hover:text-cyan-400 hover:bg-cyan-950/60 rounded transition"
                          title="Manage Learning Materials"
                        >
                          <Layers className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/courses/${c.id}/edit`}
                          className="p-1.5 text-zinc-400 hover:text-cyan-400 hover:bg-cyan-950/60 rounded transition"
                          title="Edit Course"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(c)}
                          className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Course Record"
        message={`Are you sure you want to delete course [${deleteTarget?.code}] "${deleteTarget?.title}"? All associated learning materials and student registrations for this course will also be removed permanently.`}
        confirmText="Yes, Delete Course"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
