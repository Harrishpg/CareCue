import { Download, Trash2 } from 'lucide-react';
import { useCareCue } from '../context/CareCueContext';
import { CareCueAlertEvent } from '../types/carecue';

function getDeliveryLabel(status: CareCueAlertEvent['smsStatus']): string {
  switch (status) {
    case 'sent':
      return 'sent';
    case 'failed':
      return 'failed';
    case 'skipped_cooldown':
      return 'skipped by cooldown';
    case 'disabled':
      return 'disabled';
    default:
      return 'not sent (MILD)';
  }
}

export function HistoryView() {
  const { engine } = useCareCue();
  const events = engine.alertHistory;

  const handleDownloadCsv = () => {
    const header = 'Time,Patient,Level,Reason,Confidence,Delivery Status,Details,Demo\n';
    const rows = events
      .map((ev) => {
        const iso = new Date(ev.timestamp).toISOString();
        const safeReason = `"${ev.reason.replace(/"/g, '""')}"`;
        const safeDetail = `"${(ev.smsDetail || '').replace(/"/g, '""')}"`;
        return `${iso},"${ev.patientLabel}",${ev.level},${safeReason},${ev.confidence}%,${getDeliveryLabel(
          ev.smsStatus
        )},${safeDetail},${ev.isDemo}`;
      })
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carecue-alert-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Alert History</h1>
        <p className="mt-0.5 text-xs text-slate-600">
          Complete log of MILD and EMERGENCY alerts, confidence percentages, and SMS delivery status.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-medium text-slate-500">
            Showing {events.length} recorded event{events.length === 1 ? '' : 's'}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={events.length === 0}
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f8f86] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV</span>
            </button>

            {events.length > 0 && (
              <button
                type="button"
                onClick={engine.clearHistory}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {events.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-[#F5F8FA] px-4 py-12 text-center text-xs text-slate-500">
              No alerts have been recorded yet.
            </div>
          ) : (
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Time</th>
                  <th className="py-2.5 pr-4">Bed</th>
                  <th className="py-2.5 pr-4">Level</th>
                  <th className="py-2.5 pr-4">Reason</th>
                  <th className="py-2.5 pr-4 text-right">Confidence</th>
                  <th className="py-2.5 text-right">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false,
                      })}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#0B2545] whitespace-nowrap">
                      {ev.patientLabel}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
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
                    <td className="py-3 pr-4 text-[#0B2545]">
                      {ev.reason}
                      {ev.isDemo && (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-amber-700">
                          · Demo
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-[#0B2545]">
                      {ev.confidence}%
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          ev.smsStatus === 'sent'
                            ? 'text-[#2E9E5B]'
                            : ev.smsStatus === 'failed'
                              ? 'text-[#D64545]'
                              : ev.smsStatus === 'skipped_cooldown'
                                ? 'text-[#b47f00]'
                                : 'text-slate-500'
                        }`}
                      >
                        {getDeliveryLabel(ev.smsStatus)}
                      </span>
                      {ev.smsDetail && (
                        <p className="text-[10px] text-slate-400">{ev.smsDetail}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
