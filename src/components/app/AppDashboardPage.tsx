import { FlaskConical, MessageSquareText, Mic, MicOff, Timer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCareCue } from '../../context/CareCueContext';
import { MovementStateLabel } from '../../types/carecue';
import { AlertTimeline } from '../AlertTimeline';
import { CameraFeedCard } from '../CameraFeedCard';
import { DiscomfortChart } from '../DiscomfortChart';
import { SignalCard } from '../SignalCard';
import { StatusBanner } from '../StatusBanner';

export function AppDashboardPage() {
  const navigate = useNavigate();
  const {
    patientLabel,
    camera,
    face,
    motion,
    mic,
    baseline,
    engine,
    demo,
    updateDemo,
    effectiveFaceScore,
    effectiveFaceState,
    effectiveMovementScore,
    effectiveMovementState,
    effectiveSoundScore,
    effectiveSoundState,
  } = useCareCue();

  const activeSignalsCount =
    Number(engine.faceUp) + Number(engine.movementUp) + Number(engine.soundUp);

  return (
    <div className="space-y-5">
      <StatusBanner
        level={engine.alertLevel}
        discomfortScore={engine.discomfortScore}
        confidence={engine.confidence}
        reason={engine.reason}
        activeSignalsCount={activeSignalsCount}
        patientLabel={patientLabel}
        isCalibrating={baseline.isCalibrating}
        calibrationSecondsLeft={baseline.secondsRemaining}
        smsFallbackBanner={engine.smsFallbackBanner}
        onDismissFallback={engine.dismissFallbackBanner}
      />

      {/* Quick Control Strip: Mic, 30s Calibration & Demo Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {mic.status === 'connected' ? (
            <button
              type="button"
              onClick={mic.stop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-[#2E9E5B]"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Mic Active ({mic.soundState})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={mic.start}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 font-semibold text-[#0B2545] hover:bg-slate-200/70"
            >
              <MicOff className="h-3.5 w-3.5 text-slate-500" />
              <span>Enable Laptop Mic</span>
            </button>
          )}

          {baseline.isCalibrating ? (
            <button
              type="button"
              onClick={baseline.cancelCalibration}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-semibold text-amber-950"
            >
              <Timer className="h-3.5 w-3.5" />
              <span>Calibrating ({baseline.secondsRemaining}s) · Cancel</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={baseline.startCalibration}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3 py-1.5 font-semibold text-white hover:bg-[#143763]"
            >
              <Timer className="h-3.5 w-3.5 text-[#13A89E]" />
              <span>
                {baseline.currentBaseline ? 'Recalibrate 30s Baseline' : 'Start calibration (30s)'}
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => updateDemo({ enabled: !demo.enabled })}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
            demo.enabled
              ? 'bg-[#E0A100] text-[#0B2545]'
              : 'border border-slate-200 bg-[#F5F8FA] text-[#0B2545] hover:bg-slate-200/70'
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          <span>{demo.enabled ? 'Demo Mode: ON' : 'Demo Mode: OFF'}</span>
        </button>
      </div>

      {/* Inline Demo Sliders when Demo Mode is active */}
      {demo.enabled && (
        <section className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-950">
              DEMO MODE CONTROLS — Simulate signals (hold 3s to trigger MILD / EMERGENCY)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  updateDemo({
                    faceScore: 10,
                    movementScore: 8,
                    movementState: 'still',
                    soundScore: 12,
                  })
                }
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B2545]"
              >
                Calm Preset
              </button>
              <button
                type="button"
                onClick={() =>
                  updateDemo({
                    faceScore: 74,
                    movementScore: 10,
                    movementState: 'still',
                    soundScore: 14,
                  })
                }
                className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900"
              >
                1 Signal (MILD)
              </button>
              <button
                type="button"
                onClick={() =>
                  updateDemo({
                    faceScore: 78,
                    movementScore: 76,
                    movementState: 'restless',
                    soundScore: 70,
                  })
                }
                className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#D64545]"
              >
                Multi-Signal (EMERGENCY)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-amber-200 bg-white p-2.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="dash-demo-face">Face</label>
                <span className="font-mono tabular-nums">{demo.faceScore}</span>
              </div>
              <input
                id="dash-demo-face"
                type="range"
                min={0}
                max={100}
                value={demo.faceScore}
                onChange={(e) => updateDemo({ faceScore: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#13A89E]"
              />
            </div>

            <div className="rounded-lg border border-amber-200 bg-white p-2.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="dash-demo-move">Movement ({demo.movementState})</label>
                <span className="font-mono tabular-nums">{demo.movementScore}</span>
              </div>
              <input
                id="dash-demo-move"
                type="range"
                min={0}
                max={100}
                value={demo.movementScore}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const state: MovementStateLabel =
                    val >= 72 ? 'jerky' : val >= 40 ? 'restless' : 'still';
                  updateDemo({ movementScore: val, movementState: state });
                }}
                className="mt-1.5 w-full accent-[#0B2545]"
              />
            </div>

            <div className="rounded-lg border border-amber-200 bg-white p-2.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="dash-demo-sound">Sound</label>
                <span className="font-mono tabular-nums">{demo.soundScore}</span>
              </div>
              <input
                id="dash-demo-sound"
                type="range"
                min={0}
                max={100}
                value={demo.soundScore}
                onChange={(e) => updateDemo({ soundScore: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#0284C7]"
              />
            </div>
          </div>
        </section>
      )}

      {/* Left: Live Camera Panel · Right: Three Signal Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6">
          <CameraFeedCard
            cameraState={camera.cameraState}
            imgRef={camera.imgRef}
            videoRef={camera.videoRef}
            overlayCanvasRef={face.overlayCanvasRef}
            onEsp32Loaded={camera.handleEsp32Loaded}
            onEsp32Error={camera.handleEsp32Error}
            onGoToSetup={() => navigate('/app/setup')}
            faceModelStatus={
              face.modelStatus === 'unavailable' ? 'fallback' : face.modelStatus
            }
            faceDetected={face.faceDetected}
            demoEnabled={demo.enabled}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-4">
          <SignalCard
            title="Face"
            weightLabel="40% weight"
            score={effectiveFaceScore}
            stateLabel={effectiveFaceState}
            isUp={engine.faceUp}
            detailText={
              demo.enabled
                ? 'Demo mode simulation'
                : face.faceOverlayUnavailable
                  ? 'Face overlay unavailable · fallback active'
                  : face.faceDetail
            }
            sparkline={engine.faceSparkline}
            accentColor="#13A89E"
            isDemoFallback={face.faceOverlayUnavailable && !demo.enabled}
          />

          <SignalCard
            title="Movement"
            weightLabel="30% weight"
            score={effectiveMovementScore}
            stateLabel={effectiveMovementState}
            isUp={engine.movementUp}
            detailText={
              demo.enabled
                ? 'Demo mode simulation'
                : motion.status === 'connected'
                  ? `MPU6050 motion: ${motion.movementRawValue.toFixed(3)}`
                  : 'MPU6050 USB disconnected'
            }
            sparkline={engine.movementSparkline}
            accentColor="#0B2545"
          />

          <SignalCard
            title="Sound"
            weightLabel="30% weight"
            score={effectiveSoundScore}
            stateLabel={effectiveSoundState}
            isUp={engine.soundUp}
            detailText={
              demo.enabled
                ? 'Demo mode simulation'
                : mic.status === 'connected'
                  ? 'Local microphone (never recorded)'
                  : 'Microphone off'
            }
            sparkline={engine.soundSparkline}
            accentColor="#0284C7"
          />
        </div>
      </div>

      {/* Combined Discomfort Score Chart (Last 2 Minutes) */}
      <DiscomfortChart data={engine.combinedHistory} threshold={engine.alertThreshold} />

      {/* Plain-language Reason Box + Confidence */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-[#13A89E]" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-[#0B2545]">
                  Observable Signal Summary
                </h3>
                <span className="text-xs text-slate-400">
                  · {engine.reasonSource === 'gemini' ? 'Plain-language summary (Gemini)' : 'Template summary'}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#0B2545]">{engine.reason}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] px-4 py-2 text-right shrink-0">
            <p className="text-[11px] font-medium text-slate-500">Confidence</p>
            <p className="font-mono text-lg font-bold tabular-nums text-[#0B2545]">
              {engine.confidence}%
            </p>
          </div>
        </div>
      </section>

      <AlertTimeline events={engine.alertHistory} />
    </div>
  );
}
