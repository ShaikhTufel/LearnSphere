import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-4">
        <div className="w-14 h-14 bg-cyan-950/60 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto border border-cyan-500/30">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-black text-zinc-100 tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-zinc-200">Page Not Found</h2>
        <p className="text-sm text-zinc-400 leading-relaxed">
          The requested page could not be located in the LearnSphere portal.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Learning Home
          </Link>
        </div>
      </div>
    </div>
  );
}
