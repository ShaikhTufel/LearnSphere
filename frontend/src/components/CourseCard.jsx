import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, User, Users, BookOpen, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CourseCard({ course, isEnrolled = false }) {
  const { isAdmin } = useAuth();

  const enrolledCount = course.enrolled_count ?? 0;
  const capacity = course.capacity ?? 50;
  const enrolledPercent = Math.min(Math.round((enrolledCount / capacity) * 100), 100);

  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/5 transition-all duration-200 flex flex-col group">
      {/* Thumbnail or Fallback Header */}
      <div className="h-44 w-full bg-zinc-950 relative overflow-hidden border-b border-zinc-800">
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-cyan-950/40 flex items-center justify-center p-6 text-center">
            <span className="font-mono text-cyan-400/30 text-3xl font-bold tracking-widest">
              {course.code}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="font-mono bg-zinc-950/90 backdrop-blur-xs text-cyan-400 border border-cyan-500/40 text-xs font-bold px-2.5 py-1 rounded-md">
            {course.code}
          </span>
          <span className="bg-zinc-900/90 backdrop-blur-xs text-zinc-200 border border-zinc-700 text-xs font-medium px-2 py-1 rounded-md">
            {course.department}
          </span>
        </div>

        {/* Status / Enrolled pill */}
        {isEnrolled && (
          <div className="absolute top-3 right-3 bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Enrolled
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors line-clamp-2 mb-2">
            <Link to={`/courses/${course.id}`} className="focus:outline-none rounded">
              {course.title}
            </Link>
          </h3>
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">
            {course.description}
          </p>
        </div>

        <div>
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs text-zinc-400 pt-3 border-t border-zinc-800/80 mb-3">
            <div className="flex items-center gap-1.5" title="Instructor">
              <User className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span className="truncate text-zinc-300">{course.instructor_name}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono" title="Duration">
              <Clock className="w-3.5 h-3.5 text-cyan-500/80 shrink-0" />
              <span>{course.duration_weeks} wks</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono" title="Available Materials">
              <BookOpen className="w-3.5 h-3.5 text-blue-400/80 shrink-0" />
              <span>{course.materials_count ?? 0} modules</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono" title="Enrollment count">
              <Users className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span>{enrolledCount}/{capacity} seats</span>
            </div>
          </div>

          {/* Capacity Progress Bar */}
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${enrolledPercent}%` }}
            />
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/80">
            <Link
              to={`/courses/${course.id}`}
              className="flex-1 text-center py-2 px-3 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition"
            >
              View Details
            </Link>

            {isAdmin ? (
              <Link
                to={`/admin/courses/${course.id}/edit`}
                className="py-2 px-3 text-xs font-semibold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 rounded-md transition"
              >
                Manage
              </Link>
            ) : isEnrolled ? (
              <Link
                to="/my-courses"
                className="py-2 px-3 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-md transition flex items-center gap-1"
              >
                Go to Course
              </Link>
            ) : (
              <Link
                to={`/register-course/${course.id}`}
                className="py-2 px-3 text-xs font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition flex items-center gap-1"
              >
                Enroll <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
