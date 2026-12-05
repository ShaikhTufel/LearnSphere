import React from 'react';
import { BookOpen } from 'lucide-react';

export default function EmptyState({
  title = 'No items found',
  description = 'There are no records matching your criteria.',
  icon: Icon = BookOpen,
  actionText,
  onAction,
  actionLink,
  className = ''
}) {
  return (
    <div className={`text-center py-12 px-4 bg-zinc-900 border border-zinc-800 rounded-xl ${className}`}>
      <div className="w-12 h-12 bg-zinc-800 text-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3 border border-zinc-700">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-zinc-100 mb-1">{title}</h3>
      <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-5 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center px-4 py-2 text-sm font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition"
        >
          {actionText}
        </button>
      )}
      {actionText && actionLink && (
        <a
          href={actionLink}
          className="inline-flex items-center px-4 py-2 text-sm font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition"
        >
          {actionText}
        </a>
      )}
    </div>
  );
}
