import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-7 h-7',
    lg: 'w-10 h-10',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 text-zinc-400">
      <Loader2 className={`${sizeClasses[size] || sizeClasses.md} animate-spin text-cyan-400`} />
      {message && <p className="text-sm font-medium text-zinc-400">{message}</p>}
    </div>
  );
}
