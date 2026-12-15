import { AlertTriangle, CheckCircle2, MessageCircle, MessageSquare, ShieldAlert, X } from 'lucide-react';
import { AlertLevel } from '../types/carecue';

interface StatusBannerProps {
  level: AlertLevel;
  discomfortScore: number;
  confidence: number;
  reason: string;
  activeSignalsCount: number;
  patientLabel: string;
  isCalibrating: boolean;
  calibrationSecondsLeft: number;
  smsFallbackBanner: {
    message: string;
    whatsappUrl: string;
    smsUrl: string;
  } | null;
  onDismissFallback: () => void;
}

export function StatusBanner({
  level,
  discomfortScore,
  confidence,
  reason,
  activeSignalsCount,
  patientLabel,
  isCalibrating,
  calibrationSecondsLeft,
  smsFallbackBanner,
  onDismissFallback,
}: StatusBannerProps) {
  const config =
    level === 'EMERGENCY'
      ? {
          bg: 'bg-[#D64545]',
          border: 'border-[#b93434]',
          text: 'text-white',
          subtext: 'text-red-50',
          label: 'EMERGENCY — Signals suggest discomfort',
          Icon: ShieldAlert,
          extraClass: 'urgent-gentle-pulse',
        }
      : level === 'MILD'
        ? {
            bg: 'bg-[#E0A100]',
            border: 'border-[#c48d00]',
            text: 'text-[#0B2545]',
            subtext: 'text-[#0B2545]/90',
            label: 'MILD — One elevated cue observed',
            Icon: AlertTriangle,
            extraClass: '',
          }
        : {
            bg: 'bg-[#2E9E5B]',
            border: 'border-[#25854c]',
            text: 'text-white',
            subtext: 'text-emerald-50',
            label: 'CALM — Signals within patient baseline',
            Icon: CheckCircle2,
            extraClass: '',
          };

  const Icon = config.Icon;

  return (
    <div className="space-y-3">
      <section
        aria-live="polite"
        className={`rounded-xl border ${config.border} ${config.bg} ${config.text} ${config.extraClass} px-5 py-4 transition-colors duration-300`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Icon className="mt-0.5 h-7 w-7 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-bold tracking-tight">{level}</span>
                <span className="opacity-60" aria-hidden="true">
                  ·
                </span>
                <span className="text-sm font-semibold">{config.label}</span>
                {isCalibrating && (
                  <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums">
                    Calibrating baseline ({calibrationSecondsLeft}s)
                  </span>
                )}
              </div>
              <p className={`mt-1 text-sm ${config.subtext}`}>{reason}</p>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-right">
              <div className={`text-[11px] font-medium uppercase tracking-wide ${config.subtext}`}>
                {patientLabel} · Active Cues
              </div>
              <div className="font-mono text-xl font-bold tabular-nums">
                {activeSignalsCount} / 3
              </div>
            </div>
            <div className="h-9 w-px bg-current opacity-25" aria-hidden="true" />
            <div className="text-right">
              <div className={`text-[11px] font-medium uppercase tracking-wide ${config.subtext}`}>
                Discomfort Score
              </div>
              <div className="font-mono text-2xl font-bold tabular-nums">
                {discomfortScore}
                <span className="text-xs font-normal opacity-80"> / 100</span>
              </div>
            </div>
            <div className="hidden sm:block h-9 w-px bg-current opacity-25" aria-hidden="true" />
            <div className="hidden sm:block text-right">
              <div className={`text-[11px] font-medium uppercase tracking-wide ${config.subtext}`}>
                Confidence
              </div>
              <div className="font-mono text-xl font-bold tabular-nums">{confidence}%</div>
            </div>
          </div>
        </div>
      </section>

      {smsFallbackBanner && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-[#0B2545]"
        >
          <div className="flex-1 min-w-[240px]">
            <p className="font-semibold text-amber-950">Automated SMS Alert Fallback</p>
            <p className="mt-0.5 text-amber-900">{smsFallbackBanner.message}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={smsFallbackBanner.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2E9E5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#25854c]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Open WhatsApp</span>
            </a>
            <a
              href={smsFallbackBanner.smsUrl}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#133866]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Open SMS</span>
            </a>
            <button
              type="button"
              onClick={onDismissFallback}
              aria-label="Dismiss SMS fallback warning"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-amber-900 hover:bg-amber-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
