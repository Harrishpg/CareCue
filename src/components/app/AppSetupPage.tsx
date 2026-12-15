import { BookOpen, Volume2 } from 'lucide-react';
import { useCareCue } from '../../context/CareCueContext';
import { playUrgentAlertSound } from '../../utils/audioAlerts';
import { SetupDevicesView } from '../SetupDevicesView';

export function AppSetupPage() {
  const {
    patientLabel,
    camera,
    face,
    motion,
    mic,
    baseline,
    demo,
    updateDemo,
    faceFallbackScore,
    setFaceFallbackScore,
    effectiveFaceScore,
    effectiveMovementScore,
    effectiveMovementState,
    effectiveSoundScore,
    effectiveSoundState,
    contacts,
    setContacts,
    setSetupGuideOpen,
  } = useCareCue();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B2545]">Setup &amp; Devices</h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Configure camera IP, MPU6050 serial, microphone, 30s baseline calibration, cooldown, and audio alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSetupGuideOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143763]"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#13A89E]" />
          <span>Setup guide</span>
        </button>
      </div>

      <SetupDevicesView
        patientLabel={patientLabel}
        ipAddress={camera.ipAddress}
        onChangeIp={camera.updateIpAddress}
        cameraState={camera.cameraState}
        onConnectEsp32={() => camera.connectEsp32()}
        onReconnectEsp32={camera.reconnectEsp32}
        onConnectWebcam={camera.connectWebcamFallback}
        onDisconnectCamera={camera.disconnectCamera}
        faceScore={effectiveFaceScore}
        faceModelStatus={
          face.modelStatus === 'unavailable' ? 'fallback' : face.modelStatus
        }
        faceUsingFallback={face.faceOverlayUnavailable}
        faceFallbackScore={faceFallbackScore}
        onChangeFaceFallbackScore={setFaceFallbackScore}
        motionStatus={motion.status}
        motionError={motion.error}
        isWebSerialSupported={motion.isWebSerialSupported}
        movementRawValue={motion.movementRawValue}
        movementState={effectiveMovementState}
        movementScore={effectiveMovementScore}
        onConnectMotion={motion.connect}
        onDisconnectMotion={motion.disconnect}
        micStatus={mic.status}
        micError={mic.error}
        soundScore={effectiveSoundScore}
        soundState={effectiveSoundState}
        onStartMic={mic.start}
        onStopMic={mic.stop}
        currentBaseline={baseline.currentBaseline}
        isCalibrating={baseline.isCalibrating}
        calibrationSecondsLeft={baseline.secondsRemaining}
        calibrationProgressPct={baseline.progressPct}
        onStartCalibration={baseline.startCalibration}
        onCancelCalibration={baseline.cancelCalibration}
        onResetBaseline={baseline.resetBaseline}
        demo={demo}
        onUpdateDemo={updateDemo}
      />

      {/* Cooldown & Sound Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-[#0B2545]">Cooldown &amp; Sound Preferences</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="setup-cooldown" className="block text-xs font-medium text-[#0B2545]">
              SMS Alert Cooldown
            </label>
            <select
              id="setup-cooldown"
              value={contacts.cooldownMinutes}
              onChange={(e) =>
                setContacts({ ...contacts, cooldownMinutes: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 text-xs text-[#0B2545]"
            >
              <option value={1}>1 minute</option>
              <option value={2}>2 minutes (Default)</option>
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F5F8FA] px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-[#0B2545]">Sound Alert on EMERGENCY</p>
              <p className="text-[11px] text-slate-500">Works locally even with no internet</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playUrgentAlertSound(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-slate-50"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Test</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setContacts({ ...contacts, soundAlertEnabled: !contacts.soundAlertEnabled })
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  contacts.soundAlertEnabled
                    ? 'bg-[#13A89E] text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {contacts.soundAlertEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
