import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import { GraduationCap, LogIn, Key, User, ShieldCheck, Award } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const from = location.state?.from?.pathname || '/courses';

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 text-zinc-950 rounded-xl flex items-center justify-center mx-auto shadow-xs">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-zinc-100 tracking-tight">
            Sign In to Your Account
          </h1>
          <p className="text-xs text-zinc-400">
            LearnSphere • Academic Learning Portal
          </p>
        </div>

        {error && <AlertBanner type="error" message={error} />}

        {/* Demo Credentials Quick-Fill Banner */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
            Demo Credentials (Click to fill)
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickFill('student1', 'StudentPass123!')}
              className="p-2 bg-zinc-900 hover:bg-emerald-50 border border-zinc-800 hover:border-emerald-300 rounded-lg text-left transition flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <div>
                <strong className="text-zinc-200 block text-[11px]">Student</strong>
                <span className="text-[10px] text-zinc-400">student1</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('admin', 'AdminPassword123!')}
              className="p-2 bg-zinc-900 hover:bg-cyan-950/60 border border-zinc-800 hover:border-indigo-300 rounded-lg text-left transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <div>
                <strong className="text-zinc-200 block text-[11px]">Admin</strong>
                <span className="text-[10px] text-zinc-400">admin</span>
              </div>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Username or College Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. student1 or admin@college.edu"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-zinc-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="Enter account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-zinc-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-bold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-xs transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-zinc-800/80 text-xs text-zinc-400">
          Do not have an account?{' '}
          <Link to="/register" className="font-bold text-cyan-400 hover:text-cyan-400">
            Register as a Student
          </Link>
        </div>
      </div>
    </div>
  );
}
