import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { TodayMealTracker } from "./TodayMealTracker";
import type { MissionSlot } from "@/types/dietyuk";

export function TrackView({
  initialSlot,
  source,
}: {
  initialSlot?: MissionSlot | undefined;
  source?: string | undefined;
}) {
  return (
    <div className="w-full max-w-xl mx-auto space-y-4 pb-12 animate-in fade-in duration-300">
      {/* Top Bar with Back Link */}
      <div className="flex items-center justify-between px-1">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
          <span>Kembali ke Program</span>
        </Link>
        <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          Yukie AI Camera
        </span>
      </div>

      {/* Main Streamlined Meal Tracker */}
      <TodayMealTracker
        standalone={true}
        {...(initialSlot !== undefined ? { initialSlot } : {})}
        {...(source !== undefined ? { source } : {})}
      />
    </div>
  );
}
