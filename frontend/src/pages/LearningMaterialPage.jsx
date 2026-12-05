import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import MaterialCard from '../components/MaterialCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import {
  Layers,
  Plus,
  Search,
  Filter,
  FileText,
  Video,
  Bookmark,
  ExternalLink,
  HelpCircle,
  Upload,
  X,
  BookOpen,
  ArrowLeft
} from 'lucide-react';

export default function LearningMaterialPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCourseId = searchParams.get('course') || '';

  const [materials, setMaterials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(initialCourseId);
  const [selectedType, setSelectedType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState(null);

  // Modal / Form state for Add or Edit
  const [formOpen, setFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [formData, setFormData] = useState({
    course: '',
    title: '',
    description: '',
    material_type: 'document',
    url: '',
    sequence_order: 1,
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load courses for dropdown selection
  useEffect(() => {
    async function fetchCourses() {
      try {
        const data = await api.get('/courses/');
        const list = Array.isArray(data) ? data : data.results || [];
        setCourses(list);
        if (!selectedCourse && list.length > 0 && initialCourseId) {
          setSelectedCourse(initialCourseId);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      }
    }
    fetchCourses();
  }, [initialCourseId]);

  // Load materials
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (selectedCourse) params.course = selectedCourse;
      if (selectedType) params.material_type = selectedType;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const data = await api.get('/materials/', params);
      const list = Array.isArray(data) ? data : data.results || [];
      setMaterials(list);
    } catch (err) {
      console.error('Failed to load materials:', err);
      setError(err.message || 'Unable to retrieve learning materials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedCourse, selectedType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMaterials();
  };

  const openAddModal = () => {
    setEditingMaterial(null);
    setFormData({
      course: selectedCourse || (courses[0]?.id || ''),
      title: '',
      description: '',
      material_type: 'document',
      url: '',
      sequence_order: materials.length + 1,
    });
    setSelectedFile(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (material) => {
    setEditingMaterial(material);
    setFormData({
      course: material.course,
      title: material.title,
      description: material.description || '',
      material_type: material.material_type || 'document',
      url: material.url || '',
      sequence_order: material.sequence_order || 1,
    });
    setSelectedFile(null);
    setFormError(null);
    setFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormSubmitting(true);
      setFormError(null);

      // Support multipart form data if file uploaded
      let payload;
      if (selectedFile) {
        payload = new FormData();
        payload.append('course', formData.course);
        payload.append('title', formData.title.trim());
        payload.append('description', formData.description.trim());
        payload.append('material_type', formData.material_type);
        payload.append('url', formData.url.trim());
        payload.append('sequence_order', formData.sequence_order);
        payload.append('file', selectedFile);
      } else {
        payload = {
          ...formData,
          title: formData.title.trim(),
          description: formData.description.trim(),
          url: formData.url.trim(),
        };
      }

      if (editingMaterial) {
        await api.patch(`/materials/${editingMaterial.id}/`, payload);
        setAlert({
          type: 'success',
          message: `Material "${formData.title}" updated successfully.`,
        });
      } else {
        await api.post('/materials/', payload);
        setAlert({
          type: 'success',
          message: `Material "${formData.title}" created successfully.`,
        });
      }

      setFormOpen(false);
      await fetchMaterials();
    } catch (err) {
      console.error('Failed to save material:', err);
      setFormError(err.message || 'Failed to save learning material.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/materials/${deleteTarget.id}/`);
      setAlert({
        type: 'success',
        message: `Learning material "${deleteTarget.title}" deleted.`,
      });
      setDeleteTarget(null);
      await fetchMaterials();
    } catch (err) {
      console.error('Failed to delete material:', err);
      setAlert({
        type: 'error',
        message: err.message || 'Failed to delete material.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded">
              Module 3: Learning Material Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-100 tracking-tight mt-1">
            Learning Materials CRUD Portal
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Add lecture notes, video recordings, syllabus documents, and quizzes to courses.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Learning Material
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

      {/* Filter and Course Selection */}
      <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search materials by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 flex-1 md:flex-none">
            <Filter className="w-4 h-4 text-zinc-500 shrink-0" />
            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSearchParams(e.target.value ? { course: e.target.value } : {});
              }}
              className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold"
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.code}] {c.title}
                </option>
              ))}
            </select>
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 font-semibold"
          >
            <option value="">All Types</option>
            <option value="document">Documents / PDFs</option>
            <option value="video">Video Lectures</option>
            <option value="note">Lecture Notes</option>
            <option value="link">Reference Links</option>
            <option value="quiz">Quizzes / Tests</option>
          </select>
        </div>
      </div>

      {/* Materials List */}
      {loading ? (
        <LoadingSpinner message="Fetching learning materials..." />
      ) : materials.length === 0 ? (
        <EmptyState
          title="No Learning Materials Found"
          description="There are no materials matching your selected course or filter. Click below to add one."
          icon={Layers}
          actionText="Add First Material"
          onAction={openAddModal}
        />
      ) : (
        <div className="space-y-3">
          {materials.map((mat) => (
            <MaterialCard
              key={mat.id}
              material={mat}
              canManage={true}
              onEdit={openEditModal}
              onDelete={(target) => setDeleteTarget(target)}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-900 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-zinc-800 relative animate-in fade-in zoom-in duration-150">
            <button
              onClick={() => setFormOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-400 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-zinc-100 mb-1">
              {editingMaterial ? 'Edit Learning Material' : 'Add New Learning Material'}
            </h3>
            <p className="text-xs text-zinc-400 mb-5">
              Assign materials to a college course with video links or document attachments.
            </p>

            {formError && (
              <AlertBanner type="error" message={formError} className="mb-4" />
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Course Selection */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Target Course <span className="text-red-600">*</span>
                </label>
                <select
                  required
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-zinc-200"
                >
                  <option value="" disabled>
                    Select course...
                  </option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.code}] {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Material Title <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lecture 01: Python Syntax & Variables"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* Material Type & Sequence */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                    Material Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.material_type}
                    onChange={(e) => setFormData({ ...formData, material_type: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-zinc-200"
                  >
                    <option value="document">Document / PDF</option>
                    <option value="video">Video Lecture</option>
                    <option value="note">Lecture Note</option>
                    <option value="link">Reference Link</option>
                    <option value="quiz">Self Quiz</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                    Sequence Order <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={formData.sequence_order}
                    onChange={(e) =>
                      setFormData({ ...formData, sequence_order: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {/* URL */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Resource URL (Video Link / External Reference)
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/watch?... or https://example.com/slide.pdf"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* Local File Upload */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Or Upload Document File (PDF / DOC / PPT)
                </label>
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                  className="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-slate-200"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Description / Topic Summary (Optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="Brief summary of lecture concepts or reading instructions..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/80">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition disabled:opacity-50"
                >
                  {formSubmitting
                    ? 'Saving...'
                    : editingMaterial
                    ? 'Update Material'
                    : 'Add Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Learning Material"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Students will immediately lose access to this resource.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
