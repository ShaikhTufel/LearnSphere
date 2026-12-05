import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import AlertBanner from '../components/AlertBanner';
import { ArrowLeft, Save, PlusCircle } from 'lucide-react';

export default function AddCoursePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    department: 'Computer Science',
    instructor_name: '',
    duration_weeks: 8,
    capacity: 50,
    description: '',
    thumbnail_url: '',
    is_active: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear specific field error on change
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

      await api.post('/courses/', {
        ...formData,
        code: formData.code.trim().toUpperCase(),
        duration_weeks: parseInt(formData.duration_weeks, 10) || 8,
        capacity: parseInt(formData.capacity, 10) || 50,
      });

      navigate('/admin/courses', { state: { message: `Course ${formData.code} created successfully.` } });
    } catch (err) {
      console.error('Failed to create course:', err);
      if (err.data && typeof err.data === 'object') {
        setFieldErrors(err.data);
      }
      setError(err.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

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
          Add New Course
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Create an official college course record. Students will immediately be able to register once published.
        </p>
      </div>

      {error && <AlertBanner type="error" title="Validation Error" message={error} />}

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
              placeholder="e.g. CS101, IT204"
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
            placeholder="e.g. Introduction to Computer Science and Python Programming"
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
              placeholder="e.g. Dr. Raymond Mitchell"
              value={formData.instructor_name}
              onChange={handleChange}
              className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                fieldErrors.instructor_name ? 'border-red-500 bg-red-50/50' : 'border-zinc-800'
              }`}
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
            placeholder="https://images.unsplash.com/..."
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
            placeholder="Detailed course description, syllabus overview, objectives, and prerequisites..."
            value={formData.description}
            onChange={handleChange}
            className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
              fieldErrors.description ? 'border-red-500 bg-red-50/50' : 'border-zinc-800'
            }`}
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
            Publish course immediately for student registration
          </label>
        </div>

        {/* Submit Actions */}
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
            <PlusCircle className="w-4 h-4" />
            {submitting ? 'Creating Course...' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  );
}
