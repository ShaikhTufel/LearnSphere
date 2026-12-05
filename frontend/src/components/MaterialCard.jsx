import React from 'react';
import {
  FileText,
  Video,
  Bookmark,
  ExternalLink,
  HelpCircle,
  Download,
  Edit2,
  Trash2,
  Calendar
} from 'lucide-react';

export default function MaterialCard({ material, onEdit, onDelete, canManage = false }) {
  const getIcon = () => {
    switch (material.material_type) {
      case 'video':
        return <Video className="w-5 h-5 text-indigo-600" />;
      case 'document':
        return <FileText className="w-5 h-5 text-blue-600" />;
      case 'note':
        return <Bookmark className="w-5 h-5 text-emerald-600" />;
      case 'link':
        return <ExternalLink className="w-5 h-5 text-purple-600" />;
      case 'quiz':
        return <HelpCircle className="w-5 h-5 text-amber-600" />;
      default:
        return <FileText className="w-5 h-5 text-slate-600" />;
    }
  };

  const getTypeBadge = () => {
    const badges = {
      video: 'bg-cyan-950/60 text-cyan-300 border-cyan-500/30',
      document: 'bg-blue-950/60 text-blue-300 border-blue-500/30',
      note: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
      link: 'bg-purple-950/60 text-purple-300 border-purple-500/30',
      quiz: 'bg-amber-950/60 text-amber-300 border-amber-500/30',
    };
    return badges[material.material_type] || 'bg-zinc-800 text-zinc-300 border-zinc-700';
  };

  const getTargetUrl = () => {
    if (material.file) {
      return material.file.startsWith('http')
        ? material.file
        : `http://127.0.0.1:8000${material.file}`;
    }
    return material.url;
  };

  const targetUrl = getTargetUrl();

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-cyan-500/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left: Material Info */}
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
          {getIcon()}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
              #{material.sequence_order}
            </span>
            <span className={`text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getTypeBadge()}`}>
              {material.material_type}
            </span>
            {material.course_code && (
              <span className="font-mono text-xs font-medium text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded">
                {material.course_code}
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-zinc-100 mb-1">{material.title}</h4>
          {material.description && (
            <p className="text-xs text-zinc-400 max-w-xl leading-relaxed mb-2">
              {material.description}
            </p>
          )}
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <Calendar className="w-3 h-3" />
            <span>Added {new Date(material.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
        {targetUrl ? (
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:text-cyan-300 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition"
          >
            {material.file ? (
              <>
                <Download className="w-3.5 h-3.5" /> Download File
              </>
            ) : (
              <>
                <ExternalLink className="w-3.5 h-3.5" /> Open Resource
              </>
            )}
          </a>
        ) : (
          <span className="text-xs text-slate-400 italic">No external link attached</span>
        )}

        {canManage && (
          <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
            {onEdit && (
              <button
                onClick={() => onEdit(material)}
                className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                title="Edit Material"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(material)}
                className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition"
                title="Delete Material"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
