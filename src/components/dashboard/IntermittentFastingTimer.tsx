import { useEffect, useState } from "react";
import { Clock, Flame, Play, RotateCcw, Square, Utensils } from "lucide-react";

type FastingProtocol = "14:10" | "16:8" | "18:6" | "20:4";

const PROTOCOL_HOURS: Record<FastingProtocol, { fast: number; eat: number; label: string }> = {
  "14:10": { fast: 14, eat: 10, label: "Pemula (14j Puasa / 10j Makan)" },
  "16:8": { fast: 16, eat: 8, label: "Populer (16j Puasa / 8j Makan)" },
  "18:6": { fast: 18, eat: 6, label: "Intensif (18j Puasa / 6j Makan)" },
  "20:4": { fast: 20, eat: 4, label: "Warrior (20j Puasa / 4j Makan)" },
};

interface IfTimerState {
  protocol: FastingProtocol;
  isFasting: boolean;
  startedAt: string | null;
  completedSessions: number;
}

const STORAGE_KEY = "dietyuk_if_timer";

function loadIfState(): IfTimerState {
  if (typeof window === "undefined") {
    return { protocol: "16:8", isFasting: false, startedAt: null, completedSessions: 0 };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { protocol: "16:8", isFasting: false, startedAt: null, completedSessions: 0 };
    const parsed = JSON.parse(raw) as Partial<IfTimerState>;
    return {
      protocol: parsed.protocol && parsed.protocol in PROTOCOL_HOURS ? parsed.protocol : "16:8",
      isFasting: Boolean(parsed.isFasting),
      startedAt: typeof parsed.startedAt === "string" ? parsed.startedAt : null,
      completedSessions: typeof parsed.completedSessions === "number" ? parsed.completedSessions : 0,
    };
  } catch {
    return { protocol: "16:8", isFasting: false, startedAt: null, completedSessions: 0 };
  }
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

interface IntermittentFastingTimerProps {
  highlighted?: boolean;
}

export function IntermittentFastingTimer({ highlighted = false }: IntermittentFastingTimerProps) {
  const [state, setState] = useState<IfTimerState>(loadIfState);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!state.isFasting) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.isFasting]);

  const persist = (next: IfTimerState) => {
    setState(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // noop
      }
    }
  };

  const spec = PROTOCOL_HOURS[state.protocol];
  const targetMs = spec.fast * 3600 * 1000;
  const startMs = state.startedAt ? new Date(state.startedAt).getTime() : nowMs;
  const elapsedMs = state.isFasting ? Math.max(0, nowMs - startMs) : 0;
  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const progressPct = state.isFasting
    ? Math.min(100, Math.round((elapsedMs / targetMs) * 100))
    : 0;
  const targetEndTime = state.startedAt
    ? new Date(startMs + targetMs).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleStart = () => {
    const nowIso = new Date().toISOString();
    setNowMs(Date.now());
    persist({
      ...state,
      isFasting: true,
      startedAt: nowIso,
    });
  };

  const handleStop = () => {
    const reachedTarget = elapsedMs >= targetMs;
    persist({
      ...state,
      isFasting: false,
      startedAt: null,
      completedSessions: reachedTarget ? state.completedSessions + 1 : state.completedSessions,
    });
  };

  return (
    <div
      className={`rounded-3xl border p-4 sm:p-5 space-y-3.5 transition ${
        highlighted
          ? "bg-gradient-to-br from-indigo-50 via-white to-emerald-50/40 border-indigo-200 shadow-sm"
          : "bg-white border-[#EBEBEB] shadow-xs"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${
              state.isFasting
                ? "bg-indigo-600 text-white"
                : "bg-neutral-100 text-neutral-700"
            }`}
          >
            {state.isFasting ? <Flame className="w-4 h-4" /> : <Utensils className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-extrabold text-[#1A1A1A] font-display">
                Timer Intermittent Fasting
              </h3>
              {highlighted && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  Aktif di Profilmu
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-500">{spec.label}</p>
          </div>
        </div>

        <span className="text-[11px] font-bold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full shrink-0">
          {state.completedSessions}x Selesai
        </span>
      </div>

      {/* Protocol Selector */}
      <div className="grid grid-cols-4 gap-1.5">
        {(Object.keys(PROTOCOL_HOURS) as FastingProtocol[]).map((proto) => {
          const active = state.protocol === proto;
          return (
            <button
              key={proto}
              type="button"
              disabled={state.isFasting}
              onClick={() => persist({ ...state, protocol: proto })}
              className={`py-1.5 rounded-xl text-xs font-bold border transition ${
                active
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300"
              } disabled:opacity-60`}
            >
              {proto}
            </button>
          );
        })}
      </div>

      {/* Timer Display & Progress Bar */}
      <div className="rounded-2xl bg-neutral-50 border border-neutral-100 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-neutral-700 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            {state.isFasting ? "Sedang Puasa" : "Jendela Makan"}
          </span>
          {state.isFasting && targetEndTime && (
            <span className="text-[11px] text-neutral-500">
              Selesai pukul <strong className="text-neutral-800">{targetEndTime} WIB</strong>
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-2xl font-black tracking-tight text-[#1A1A1A] font-mono">
              {state.isFasting ? formatDuration(elapsedMs) : `${spec.fast}:00:00`}
            </p>
            <p className="text-[11px] text-neutral-500">
              {state.isFasting
                ? remainingMs > 0
                  ? `Sisa waktu puasa: ${formatDuration(remainingMs)}`
                  : "Target puasa tercapai! Kamu boleh berbuka 🎉"
                : `Tekan mulai setelah makan malam terakhir untuk jendela ${spec.fast} jam.`}
            </p>
          </div>
          {state.isFasting && (
            <span className="text-sm font-black text-indigo-600">{progressPct}%</span>
          )}
        </div>

        <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {!state.isFasting ? (
          <button
            type="button"
            onClick={handleStart}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Mulai Puasa ({state.protocol})</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleStop}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Akhiri Puasa</span>
            </button>
            <button
              type="button"
              onClick={handleStart}
              title="Reset mulai dari sekarang"
              className="p-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
