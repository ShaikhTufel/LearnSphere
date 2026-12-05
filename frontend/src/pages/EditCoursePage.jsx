import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditCoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    department: '',
    instructor_name: '',
    duration_weeks: 8,
    capacity: 50,
    description: '',
    thumbnail_url: '',
    is_active: true,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    async function fetchCourse() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.get(`/courses/${id}/`);
        setFormData({
          code: data.code || '',
          title: data.title || '',
          department: data.department || 'Computer Science',
          instructor_name: data.instructor_name || '',
          duration_weeks: data.duration_weeks || 8,
          capacity: data.capacity || 50,
          description: data.description || '',
          thumbnail_url: data.thumbnail_url || '',
          is_active: Boolean(data.is_active),
        });
      } catch (err) {
        console.error('Failed to load course for editing:', err);
        setError('Failed to load existing course details.');
      } finally {
        setLoading(false);
      }
    }
    fetchCourse();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      setFieldErrors({});

      await api.put(`/courses/${id}/`, {
        ...formData,
        code: formData.code.trim().toUpperCase(),
        duration_weeks: parseInt(formData.duration_weeks, 10) || 8,
        capacity: parseInt(formData.capacity, 10) || 50,
      });

      navigate('/admin/courses');
    } catch (err) {
      console.error('Failed to update course:', err);
      if (err.data && typeof err.data === 'object') {
        setFieldErrors(err.data);
      }
      setError(err.message || 'Failed to update course details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LoadingSpinner message="Retrieving course data for editing..." />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Course Management
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight">
          Edit Course Information
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Update course specifications, instructor assignment, and capacity limits.
        </p>
      </div>

      {error && <AlertBanner type="error" title="Update Error" message={error} />}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Course Code */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Course Code <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="code"
              required
              value={formData.code}
              onChange={handleChange}
              className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 uppercase ${
                fieldErrors.code ? 'border-red-500 bg-red-50/50' : 'border-zinc-800'
              }`}
            />
            {fieldErrors.code && (
              <p className="text-xs text-red-600 mt-1">{fieldErrors.code[0] || fieldErrors.code}</p>
            )}
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Department <span className="text-red-600">*</span>
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-zinc-200"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Software Engineering">Software Engineering</option>
              <option value="Data Science">Data Science</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
            Course Title <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
              fieldErrors.title ? 'border-red-500 bg-red-50/50' : 'border-zinc-800'
            }`}
          />
          {fieldErrors.title && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.title[0] || fieldErrors.title}</p>
          )}
        </div>

        {/* Instructor, Duration, Capacity */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Instructor Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="instructor_name"
              required
              value={formData.instructor_name}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Duration (Weeks) <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              name="duration_weeks"
              min="1"
              max="52"
              required
              value={formData.duration_weeks}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Student Capacity <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              name="capacity"
              min="1"
              max="500"
              required
              value={formData.capacity}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        {/* Thumbnail URL */}
        <div>
          <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
            Thumbnail Image URL (Optional)
          </label>
          <input
            type="url"
            name="thumbnail_url"
            value={formData.thumbnail_url}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
            Course Description & Syllabus <span className="text-red-600">*</span>
          </label>
          <textarea
            name="description"
            rows="5"
            required
            value={formData.description}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        {/* Active Checkbox */}
        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="is_active"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            className="w-4 h-4 text-cyan-400 border-zinc-700 rounded focus:ring-cyan-500"
          />
          <label htmlFor="is_active" className="text-xs font-semibold text-zinc-300 select-none cursor-pointer">
            Course is active and open for registration
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
          <Link
            to="/admin/courses"
            className="px-4 py-2 text-sm font-semibold text-zinc-400 hover:text-zinc-200"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
