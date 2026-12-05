import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import { GraduationCap, UserPlus, User, Mail, Key, ShieldCheck, Award } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'student',
    student_id: '',
    department: 'Computer Science',
    phone: '',
    password: '',
    password_confirm: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirm) {
      setError('Password and password confirmation do not match.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setFieldErrors({});

      await register({
        ...formData,
        username: formData.username.trim(),
        email: formData.email.trim(),
      });

      navigate('/courses');
    } catch (err) {
      console.error('Registration error:', err);
      if (err.data && typeof err.data === 'object') {
        setFieldErrors(err.data);
      }
      setError(err.message || 'Registration failed. Please check the entered fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 text-zinc-950 rounded-xl flex items-center justify-center mx-auto shadow-xs">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-zinc-100 tracking-tight">
            Create an Academic Account
          </h1>
          <p className="text-xs text-zinc-400">
            LearnSphere • Student & Faculty Registration Portal
          </p>
        </div>

        {error && <AlertBanner type="error" title="Registration Failed" message={error} />}

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Role Choice */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 border rounded-xl flex items-center gap-2 cursor-pointer transition text-xs font-semibold ${
                  formData.role === 'student'
                    ? 'border-indigo-600 bg-cyan-950/60/50 text-cyan-400'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={formData.role === 'student'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="block font-bold">Student</span>
                  <span className="text-[10px] text-zinc-400">Register for courses</span>
                </div>
              </label>

              <label
                className={`p-3 border rounded-xl flex items-center gap-2 cursor-pointer transition text-xs font-semibold ${
                  formData.role === 'admin'
                    ? 'border-indigo-600 bg-cyan-950/60/50 text-cyan-400'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={formData.role === 'admin'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <span className="block font-bold">Administrator</span>
                  <span className="text-[10px] text-zinc-400">Manage all courses</span>
                </div>
              </label>
            </div>
          </div>

          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                First Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="first_name"
                required
                placeholder="e.g. Alex"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                placeholder="e.g. Morgan"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Username <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="username"
                required
                placeholder="e.g. alex2026"
                value={formData.username}
                onChange={handleChange}
                className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                  fieldErrors.username ? 'border-red-500' : 'border-zinc-800'
                }`}
              />
              {fieldErrors.username && (
                <p className="text-[11px] text-red-600 mt-1">{fieldErrors.username[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                College Email <span className="text-red-600">*</span>
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="e.g. alex@college.edu"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                  fieldErrors.email ? 'border-red-500' : 'border-zinc-800'
                }`}
              />
              {fieldErrors.email && (
                <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email[0]}</p>
              )}
            </div>
          </div>

          {/* Student ID & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Student ID / Roll No.
              </label>
              <input
                type="text"
                name="student_id"
                placeholder="e.g. CS-2026-042"
                value={formData.student_id}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Department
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
                <option value="Mathematics">Mathematics</option>
              </select>
            </div>
          </div>

          {/* Password & Confirm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Password <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                name="password"
                required
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-3 py-2 text-sm bg-zinc-950 border rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                  fieldErrors.password ? 'border-red-500' : 'border-zinc-800'
                }`}
              />
              {fieldErrors.password && (
                <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                name="password_confirm"
                required
                placeholder="Re-enter password"
                value={formData.password_confirm}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition disabled:opacity-50 flex items-center justify-center gap-2 pt-2.5 mt-2"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Registering Account...' : 'Complete Registration'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-zinc-800/80 text-xs text-zinc-400">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-cyan-400 hover:text-cyan-400">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
