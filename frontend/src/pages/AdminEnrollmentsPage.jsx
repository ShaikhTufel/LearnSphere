import React, { useState, useEffect } from 'react';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import {
  Users,
  Search,
  Filter,
  Calendar,
  BookOpen,
  Mail,
  Layers,
  Award,
  Trash2,
  Download
} from 'lucide-react';

export default function AdminEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);

  const [selectedCourse, setSelectedCourse] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsData, coursesData, enrollmentsData] = await Promise.all([
        api.get('/admin/stats/'),
        api.get('/courses/'),
        api.get('/enrollments/')
      ]);

      setStats(statsData);
      setCourses(Array.isArray(coursesData) ? coursesData : coursesData.results || []);
      setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : enrollmentsData.results || []);
    } catch (err) {
      console.error('Failed to load admin enrollment overview:', err);
      setError(err.message || 'Unable to retrieve administrative enrollment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleStatusChange = async (enr, newStatus) => {
    try {
      setUpdatingId(enr.id);
      await api.patch(`/enrollments/${enr.id}/`, { status: newStatus });
      setEnrollments((prev) =>
        prev.map((item) => (item.id === enr.id ? { ...item, status: newStatus } : item))
      );
      setAlert({
        type: 'success',
        message: `Updated enrollment status to "${newStatus}".`
      });
    } catch (err) {
      console.error('Failed to update enrollment status:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Failed to update enrollment status.'
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/enrollments/${deleteTarget.id}/`);
      setDeleteTarget(null);
      setAlert({
        type: 'success',
        message: 'Student enrollment removed successfully.'
      });
      await loadAdminData();
    } catch (err) {
      console.error('Failed to delete enrollment:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Failed to remove enrollment.'
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredEnrollments = enrollments.filter((enr) => {
    const student = enr.student_details || {};
    const course = enr.course_details || {};
    const q = search.toLowerCase();

    const matchesSearch =
      (student.username || '').toLowerCase().includes(q) ||
      (student.email || '').toLowerCase().includes(q) ||
      (student.student_id || '').toLowerCase().includes(q) ||
      (student.first_name || '').toLowerCase().includes(q) ||
      (course.code || '').toLowerCase().includes(q) ||
      (course.title || '').toLowerCase().includes(q);

    const matchesCourse = selectedCourse ? String(course.id) === String(selectedCourse) : true;
    const matchesStatus = statusFilter ? enr.status === statusFilter : true;

    return matchesSearch && matchesCourse && matchesStatus;
  });

  const handleExportCsv = () => {
    const headers = ['Student ID', 'Student Name', 'Email', 'Course Code', 'Course Title', 'Status', 'Enrollment Date', 'Remarks'];
    const rows = filteredEnrollments.map((enr) => {
      const s = enr.student_details || {};
      const c = enr.course_details || {};
      const name = s.first_name ? `${s.first_name} ${s.last_name || ''}`.trim() : s.username || '';
      return [
        s.student_id || 'N/A',
        name,
        s.email || '',
        c.code || '',
        c.title || '',
        enr.status || '',
        enr.enrolled_at ? new Date(enr.enrolled_at).toLocaleDateString() : '',
        (enr.remarks || '').replace(/"/g, '""')
      ]
        .map((val) => `"${val}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'learnsphere_enrollments.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded">
              Module 4: Admin Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight mt-1">
            Student Course Registrations & Admin Analytics
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Monitor college-wide student enrollments, registration metrics, and course rosters.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredEnrollments.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-zinc-300 bg-zinc-900 hover:bg-zinc-950 border border-zinc-700 rounded-lg shadow-xs transition disabled:opacity-50 self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-cyan-400" /> Export Roster CSV
        </button>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {error && <AlertBanner type="error" message={error} />}

      {/* Analytics Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Total Courses
              </span>
              <BookOpen className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-zinc-100">{stats.metrics?.total_courses}</div>
            <span className="text-xs text-zinc-400">
              {stats.metrics?.active_courses} active offerings
            </span>
          </div>

          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Registered Students
              </span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-zinc-100">{stats.metrics?.total_students}</div>
            <span className="text-xs text-zinc-400">Verified student accounts</span>
          </div>

          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Active Enrollments
              </span>
              <Award className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-zinc-100">{stats.metrics?.total_enrollments}</div>
            <span className="text-xs text-zinc-400">Course seat assignments</span>
          </div>

          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Learning Materials
              </span>
              <Layers className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-zinc-100">{stats.metrics?.total_materials}</div>
            <span className="text-xs text-zinc-400">Lectures & documents</span>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search student name, ID, email, or course code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-zinc-950"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-zinc-500 shrink-0" />
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold w-full sm:w-56"
          >
            <option value="">All Courses Roster</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.code}] {c.title}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold w-full sm:w-36"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>
      </div>

      {/* Registrations Table */}
      {loading ? (
        <LoadingSpinner message="Loading course enrollment rosters..." />
      ) : filteredEnrollments.length === 0 ? (
        <EmptyState
          title="No Registrations Found"
          description="No student enrollments matched your search or selected course roster."
          icon={Users}
        />
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Enrolled Course</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Enrollment Date</th>
                  <th className="py-3 px-4">Remarks</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 text-zinc-300">
                {filteredEnrollments.map((enr) => {
                  const student = enr.student_details || {};
                  const course = enr.course_details || {};
                  return (
                    <tr key={enr.id} className="hover:bg-zinc-800/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-zinc-100 whitespace-nowrap">
                        {student.student_id || 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-zinc-100 whitespace-nowrap">
                        {student.first_name ? `${student.first_name} ${student.last_name || ''}` : student.username}
                      </td>
                      <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-zinc-500" />
                          {student.email}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded mr-1.5">
                          {course.code}
                        </span>
                        <span className="text-zinc-200 font-medium">{course.title}</span>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <select
                          value={enr.status}
                          disabled={updatingId === enr.id}
                          onChange={(e) => handleStatusChange(enr, e.target.value)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                            enr.status === 'active'
                              ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/30'
                              : enr.status === 'completed'
                                ? 'text-blue-300 bg-blue-950/60 border-blue-500/30'
                                : 'text-zinc-400 bg-zinc-800 border-zinc-800'
                          }`}
                        >
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                          <option value="dropped">Dropped</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                          {new Date(enr.enrolled_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-zinc-400 italic max-w-xs truncate">
                        {enr.remarks || '—'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enr)}
                          className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                          title="Remove Enrollment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Student Enrollment"
        message={`Are you sure you want to remove enrollment for "${deleteTarget?.student_details?.username}" from [${deleteTarget?.course_details?.code}]?`}
        confirmText="Yes, Remove"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
