import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CombinedScorePoint } from '../types/carecue';

interface DiscomfortChartProps {
  data: CombinedScorePoint[];
  threshold: number;
}

export function DiscomfortChart({ data, threshold }: DiscomfortChartProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#0B2545]">
            Discomfort Score (Last 2 Minutes)
          </h3>
          <p className="text-xs text-slate-500">
            Smoothed weighted fusion (Face 40% · Movement 30% · Sound 30%) · Dashed line marks alert threshold ({threshold})
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {data.length}s window
        </span>
      </div>

      <div className="mt-4 h-[210px] w-full">
        {data.length < 2 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 bg-[#F5F8FA] text-xs text-slate-500">
            Collecting initial telemetry points for the 2-minute fusion chart…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'JetBrains Mono' }}
                minTickGap={28}
                stroke="#CBD5E1"
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'JetBrains Mono' }}
                stroke="#CBD5E1"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              <ReferenceLine
                y={threshold}
                stroke="#D64545"
                strokeDasharray="5 5"
                strokeWidth={1.5}
              />
              <Line
                type="monotone"
                dataKey="score"
                name="Discomfort Score"
                stroke="#13A89E"
                strokeWidth={2.25}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
