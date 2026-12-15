import {
  Activity,
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  History,
  Pencil,
  Phone,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useCareCue } from '../../context/CareCueContext';
import { Footer } from '../Footer';
import { SetupGuideModal } from '../SetupGuideModal';

const APP_NAV = [
  { to: '/app', end: true, label: 'Device Preview', icon: CheckCircle2 },
  { to: '/app/dashboard', end: false, label: 'Dashboard', icon: Activity },
  { to: '/app/setup', end: false, label: 'Setup', icon: Settings },
  { to: '/app/contacts', end: false, label: 'Alert contacts', icon: Phone },
  { to: '/app/history', end: false, label: 'Alert history', icon: History },
];

export function AppShell() {
  const {
    patientLabel,
    setPatientLabel,
    camera,
    motion,
    mic,
    demo,
    engine,
    setupGuideOpen,
    setSetupGuideOpen,
  } = useCareCue();

  const [editingBed, setEditingBed] = useState(false);
  const [draftBed, setDraftBed] = useState(patientLabel);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sendingManual, setSendingManual] = useState(false);

  const camOk = camera.cameraState.status === 'connected';
  const motionOk = motion.status === 'connected';
  const micOk = mic.status === 'connected';
  const isLive = camOk || motionOk || micOk;

  const commitBed = () => {
    setPatientLabel(draftBed);
    setEditingBed(false);
  };

  const handleConfirmManualEmergency = async () => {
    setSendingManual(true);
    await engine.triggerManualEmergencyAlert();
    setSendingManual(false);
    setConfirmOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FA] text-[#0B2545]">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-[#163A66] bg-[#0B2545] text-white lg:w-64 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col justify-between p-4 sm:p-5">
            <div>
              {/* Brand */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#13A89E]/40 bg-[#13A89E]/20 text-[#13A89E]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        d="M6.5 10.5a5.5 5.5 0 1 1 10.4 2.5c-.6 1.2-1.9 2-2.2 3.3-.2.9-.8 1.7-1.7 1.7a1.5 1.5 0 0 1-1.5-1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path d="M9.5 10.5a2.5 2.5 0 0 1 4.5-1.4" strokeLinecap="round" />
                      <path d="M19.5 8.5c1.1 1.6 1.1 4.4 0 6" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-base font-bold tracking-tight">CareCue</span>
                    <p className="text-[11px] text-slate-300">Bedside Monitor</p>
                  </div>
                </div>
              </div>

              <Link
                to="/"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to website</span>
              </Link>

              {/* Sidebar Nav Links */}
              <nav aria-label="App sections" className="mt-5 flex flex-row flex-wrap gap-1.5 lg:flex-col">
                {APP_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#13A89E] text-white'
                            : 'text-slate-300 hover:bg-[#10325C] hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 hidden lg:block space-y-2 border-t border-[#163A66] pt-4 text-[11px] text-slate-300">
              <p>Team ASTRA · Track 03</p>
              <button
                type="button"
                onClick={() => setSetupGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13A89E] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Open Setup guide</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col">
          {/* App Top Bar */}
          <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {editingBed ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitBed();
                    }}
                  >
                    <input
                      type="text"
                      value={draftBed}
                      autoFocus
                      maxLength={28}
                      onChange={(e) => setDraftBed(e.target.value)}
                      onBlur={commitBed}
                      aria-label="Edit bed label"
                      className="w-28 rounded-lg border border-[#13A89E] bg-[#F5F8FA] px-2.5 py-1 text-xs font-semibold text-[#0B2545] focus:outline-none"
                    />
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftBed(patientLabel);
                      setEditingBed(true);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1 text-xs font-semibold text-[#0B2545] hover:border-[#13A89E]"
                  >
                    <span>{patientLabel}</span>
                    <Pencil className="h-3 w-3 text-slate-400" />
                  </button>
                )}

                <span className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-2.5 py-1 text-xs font-semibold">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLive ? 'bg-[#2E9E5B]' : demo.enabled ? 'bg-[#E0A100]' : 'bg-slate-400'
                    }`}
                  />
                  {isLive ? 'LIVE' : demo.enabled ? 'DEMO' : 'STANDBY'}
                </span>

                <span
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    camOk
                      ? 'border-[#2E9E5B]/40 bg-[#2E9E5B]/10 text-[#2E9E5B]'
                      : 'border-slate-200 bg-[#F5F8FA] text-slate-500'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Camera</span>
                </span>

                <span
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    motionOk
                      ? 'border-[#2E9E5B]/40 bg-[#2E9E5B]/10 text-[#2E9E5B]'
                      : 'border-slate-200 bg-[#F5F8FA] text-slate-500'
                  }`}
                >
                  <Cpu className="h-3.5 w-3.5" />
                  <span>MPU6050</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSetupGuideOpen(true)}
                  className="inline-flex lg:hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#13A89E]" />
                  <span>Setup guide</span>
                </button>

                {/* Manual red "Send emergency alert now" button on EVERY app page */}
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D64545] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#b93434]"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Send emergency alert now</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">
            <div className="mx-auto max-w-[1280px]">
              <Outlet />
            </div>
          </main>

          <Footer />
        </div>
      </div>

      {/* Confirmation Modal for Manual Emergency Alert */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-emergency-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2545]/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#D64545]" />
              <div>
                <h2 id="manual-emergency-title" className="text-base font-bold text-[#0B2545]">
                  Send emergency alert now?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  This will immediately log an <strong>EMERGENCY</strong> alert for{' '}
                  <strong>{patientLabel}</strong>, play the audio chime, and send an SMS to your registered caregiver contact(s) (or offer WhatsApp/SMS fallback).
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#0B2545] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sendingManual}
                onClick={handleConfirmManualEmergency}
                className="rounded-lg bg-[#D64545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b93434] disabled:opacity-60"
              >
                {sendingManual ? 'Sending…' : 'Confirm & Send Alert'}
              </button>
            </div>
          </div>
        </div>
      )}

      <SetupGuideModal isOpen={setupGuideOpen} onClose={() => setSetupGuideOpen(false)} />
    </div>
  );
}
