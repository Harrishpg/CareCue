import { CareCueAlertEvent } from '../types/carecue';

interface AlertTimelineProps {
  events: CareCueAlertEvent[];
}

function formatSmsChip(status: CareCueAlertEvent['smsStatus']): { text: string; tone: string } {
  switch (status) {
    case 'sent':
      return { text: 'sent', tone: 'bg-emerald-50 text-[#2E9E5B] border-emerald-200' };
    case 'failed':
      return { text: 'failed', tone: 'bg-red-50 text-[#D64545] border-red-200' };
    case 'skipped_cooldown':
      return { text: 'skipped by cooldown', tone: 'bg-amber-50 text-[#b47f00] border-amber-200' };
    case 'disabled':
      return { text: 'SMS off', tone: 'bg-slate-100 text-slate-600 border-slate-200' };
    default:
      return { text: 'log only (MILD)', tone: 'bg-slate-50 text-slate-500 border-slate-200' };
  }
}

export function AlertTimeline({ events }: AlertTimelineProps) {
  const recent20 = events.slice(0, 20);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#0B2545]">Alert Timeline</h3>
          <p className="text-xs text-slate-500">
            Last 20 MILD and EMERGENCY events · Automatic SMS sent on EMERGENCY
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {recent20.length} / {events.length}
        </span>
      </div>

      <div className="mt-3 overflow-x-auto">
        {recent20.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-[#F5F8FA] px-4 py-8 text-center text-xs text-slate-500">
            No MILD or EMERGENCY events logged yet.
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 pr-4">Level</th>
                <th className="py-2 pr-4">Reason</th>
                <th className="py-2 text-right">SMS Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent20.map((ev) => {
                const smsChip = formatSmsChip(ev.smsStatus);
                return (
                  <tr key={ev.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          ev.level === 'EMERGENCY'
                            ? 'bg-[#D64545]/10 text-[#D64545]'
                            : 'bg-[#E0A100]/15 text-[#9a6d00]'
                        }`}
                      >
                        {ev.level}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-[#0B2545]">
                      <span>{ev.reason}</span>
                      {ev.isDemo && (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-amber-700">
                          · Demo
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <span
                        title={ev.smsDetail}
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${smsChip.tone}`}
                      >
                        {smsChip.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
