import { AlertCircle, Cpu, Unplug } from 'lucide-react';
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
import { useCareCue } from '../../context/CareCueContext';

export function MotionPreview() {
  const { motion } = useCareCue();
  const isConnected = motion.status === 'connected';

  const stateBadgeStyle =
    motion.movementState === 'jerky'
      ? 'bg-[#D64545]/12 text-[#D64545] border-[#D64545]/40'
      : motion.movementState === 'restless'
        ? 'bg-[#E0A100]/15 text-[#9a6d00] border-[#E0A100]/50'
        : 'bg-[#2E9E5B]/12 text-[#2E9E5B] border-[#2E9E5B]/40';

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0B2545]">
            B) Movement Preview (MPU6050 on Arduino Uno)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            USB Web Serial (<span className="font-mono">115200</span> baud) · 100 ms JSON lines
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
            isConnected
              ? 'border-[#2E9E5B]/40 bg-[#2E9E5B]/10 text-[#2E9E5B]'
              : 'border-slate-200 bg-[#F5F8FA] text-slate-600'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-[#2E9E5B]' : 'bg-slate-400'}`}
          />
          {isConnected ? 'USB Connected' : 'Not Connected'}
        </span>
      </div>

      {/* Connect / Disconnect buttons */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        {isConnected ? (
          <button
            type="button"
            onClick={motion.disconnect}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#D64545] hover:bg-red-100"
          >
            <Unplug className="h-3.5 w-3.5" />
            <span>Disconnect</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={motion.connect}
            disabled={motion.status === 'connecting'}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143763] disabled:opacity-60"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>{motion.status === 'connecting' ? 'Connecting…' : 'Connect MPU6050 (USB)'}</span>
          </button>
        )}

        {!motion.isWebSerialSupported && (
          <span className="text-xs font-medium text-[#D64545]">Use Chrome or Edge</span>
        )}
      </div>

      {/* Error & Wiring Warnings */}
      {motion.error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#D64545]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{motion.error}</span>
        </div>
      )}

      {isConnected && motion.wiringWarning && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E0A100]" />
          <span>No data yet, check wiring (A4 to SDA, A5 to SCL)</span>
        </div>
      )}

      {/* Big State Badge + Numeric Value */}
      <div className="mt-3.5 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F5F8FA] p-4">
        <div>
          <p className="text-[11px] font-medium text-slate-500">Current State</p>
          <span
            className={`mt-1 inline-block rounded-lg border px-3 py-1 text-sm font-bold uppercase tracking-wide ${stateBadgeStyle}`}
          >
            {motion.movementState}
          </span>
        </div>

        <div className="text-right">
          <p className="text-[11px] font-medium text-slate-500">Motion Magnitude</p>
          <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#0B2545]">
            {motion.movementRawValue.toFixed(3)}
          </p>
        </div>
      </div>

      {/* Live 15-second Line Chart with dashed 0.04 and 0.15 thresholds */}
      <div className="mt-3.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span className="font-medium text-[#0B2545]">Live 15-Second Motion Chart</span>
          <span className="font-mono">Thresholds: 0.04 restless · 0.15 jerky</span>
        </div>

        <div className="h-[175px] w-full rounded-xl border border-slate-200 bg-[#F5F8FA] p-2">
          {motion.motionHistory15s.length < 2 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-500">
              {isConnected ? 'Waiting for JSON packets…' : 'Connect Arduino Uno to view live 15s waveform'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={motion.motionHistory15s} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="timeLabel"
                  tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'JetBrains Mono' }}
                  minTickGap={22}
                  stroke="#CBD5E1"
                />
                <YAxis
                  domain={[0, 0.25]}
                  tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'JetBrains Mono' }}
                  stroke="#CBD5E1"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                />
                <ReferenceLine
                  y={0.04}
                  stroke="#E0A100"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <ReferenceLine
                  y={0.15}
                  stroke="#D64545"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Line
                  type="monotone"
                  dataKey="motion"
                  name="Motion"
                  stroke="#13A89E"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Last Raw JSON Line Monospace Box */}
      <div className="mt-3 rounded-lg border border-slate-200 bg-[#0B2545] px-3 py-2 font-mono text-[11px] text-slate-200 truncate">
        <span className="text-slate-400">Raw line: </span>
        <span>{motion.lastRawLine ?? '{"state":"still","motion":0.000} (awaiting serial)'}</span>
      </div>
    </section>
  );
}
