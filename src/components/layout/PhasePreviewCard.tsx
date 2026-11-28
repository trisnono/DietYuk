import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

interface PhasePreviewCardProps {
  phaseLabel: string;
  title: string;
  description: string;
  highlights: string[];
  icon: ReactNode;
}

export function PhasePreviewCard({
  phaseLabel,
  title,
  description,
  highlights,
  icon,
}: PhasePreviewCardProps) {
  return (
    <div className="max-w-2xl mx-auto lg:mx-0 space-y-4">
      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 text-brand-700 border border-indigo-200">
            <Sparkles className="w-3 h-3" />
            {phaseLabel}
          </span>
          <div className="w-10 h-10 rounded-2xl dy-grad text-white grid place-items-center">
            {icon}
          </div>
        </div>

        <div>
          <h1 className="font-display font-extrabold text-xl text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{description}</p>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Fitur yang Akan Dibangun:
          </p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-mint font-bold">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link
          to="/"
          className="w-full py-3 rounded-2xl border-2 border-brand-500 text-brand-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Dashboard Utama
        </Link>
      </div>
    </div>
  );
}
