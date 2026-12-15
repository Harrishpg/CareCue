import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { SignalSamplePoint } from '../types/carecue';

interface SignalCardProps {
  title: string;
  weightLabel: string;
  score: number;
  stateLabel: string;
  isUp: boolean;
  detailText: string;
  sparkline: SignalSamplePoint[];
  accentColor: string;
  isDemoFallback?: boolean;
}

export function SignalCard({
  title,
  weightLabel,
  score,
  stateLabel,
  isUp,
  detailText,
  sparkline,
  accentColor,
  isDemoFallback = false,
}: SignalCardProps) {
  const barColor = isUp
    ? 'bg-[#D64545]'
    : score >= 35
      ? 'bg-[#E0A100]'
      : 'bg-[#13A89E]';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#0B2545]">{title}</h3>
            <span className="text-[11px] text-slate-400">· {weightLabel}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {isDemoFallback ? 'Face signal: demo mode' : detailText}
          </p>
        </div>

        <div className="text-right shrink-0">
          <span
            className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
              isUp
                ? 'bg-[#D64545]/10 text-[#D64545]'
                : 'bg-slate-100 text-[#0B2545]'
            }`}
          >
            {stateLabel}
          </span>
          {isUp && (
            <p className="mt-0.5 text-[10px] font-semibold text-[#D64545]">
              Above baseline (3s+)
            </p>
          )}
        </div>
      </div>

      {/* Score Bar 0..100 + Sparkline */}
      <div className="mt-3 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-2xl font-bold tabular-nums text-[#0B2545]">
              {Math.round(score)}
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">/ 100</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all duration-200 ${barColor}`}
              style={{ width: `${Math.max(0, Math.min(100, Math.round(score)))}%` }}
            />
          </div>
        </div>

        <div className="h-12 w-28 shrink-0">
          {sparkline.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkline}>
                <YAxis domain={[0, 100]} hide />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={isUp ? '#D64545' : accentColor}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-md bg-slate-50 text-[10px] text-slate-400">
              Buffering…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
