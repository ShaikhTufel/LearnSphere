import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Layers, Users, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 mt-auto border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Project Details */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-zinc-950">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-zinc-100 font-bold text-lg tracking-tight">LearnSphere</span>
            </div>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed mb-4">
              A modern interactive tech &amp; academic learning platform.
              Empowers administrators to orchestrate courses and learning materials while providing students
              streamlined course registration, material access, and progress tracking.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-medium text-zinc-300 bg-zinc-900 px-3 py-1.5 rounded-md border border-zinc-800">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              STACK: React + Django REST + SQLite/MySQL
            </div>
          </div>

          {/* Column 2: System Modules */}
          <div>
            <h3 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-wider mb-3">
              Platform Modules
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>Course Catalog &amp; Search</span>
              </li>
              <li className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Student Registration</span>
              </li>
              <li className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Learning Material Mgmt</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <span>Admin Command Center</span>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Navigation */}
          <div>
            <h3 className="text-xs font-mono font-bold text-zinc-200 uppercase tracking-wider mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link to="/" className="hover:text-cyan-400 transition">Home</Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-cyan-400 transition">Course Catalog</Link>
              </li>
              <li>
                <Link to="/my-courses" className="hover:text-cyan-400 transition">My Registered Courses</Link>
              </li>
              <li>
                <Link to="/admin/courses" className="hover:text-cyan-400 transition">Admin Course Management</Link>
              </li>
              <li>
                <Link to="/admin/materials" className="hover:text-cyan-400 transition">Learning Materials Portal</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-800/80 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} LearnSphere – Interactive Learning Platform.</p>
          <p className="mt-2 sm:mt-0 font-mono">Built for speed, clarity, and deep focus.</p>
        </div>
      </div>
    </footer>
  );
}
