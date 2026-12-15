import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Laptop,
  Lock,
  Mic,
  MicOff,
  RefreshCw,
  RotateCcw,
  Timer,
} from 'lucide-react';
import {
  CameraHookState,
  DemoSignalsState,
  MovementStateLabel,
  PatientBaseline,
  SoundStateLabel,
} from '../types/carecue';

interface SetupDevicesViewProps {
  patientLabel: string;
  // Camera
  ipAddress: string;
  onChangeIp: (ip: string) => void;
  cameraState: CameraHookState;
  onConnectEsp32: () => void;
  onReconnectEsp32: () => void;
  onConnectWebcam: () => void;
  onDisconnectCamera: () => void;
  // Face
  faceScore: number;
  faceModelStatus: 'idle' | 'loading' | 'ready' | 'fallback';
  faceUsingFallback: boolean;
  faceFallbackScore: number;
  onChangeFaceFallbackScore: (val: number) => void;
  // Motion Serial
  motionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  motionError: string | null;
  isWebSerialSupported: boolean;
  movementRawValue: number;
  movementState: MovementStateLabel;
  movementScore: number;
  onConnectMotion: () => void;
  onDisconnectMotion: () => void;
  // Microphone
  micStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  micError: string | null;
  soundScore: number;
  soundState: SoundStateLabel;
  onStartMic: () => void;
  onStopMic: () => void;
  // Baseline Calibration
  currentBaseline: PatientBaseline | null;
  isCalibrating: boolean;
  calibrationSecondsLeft: number;
  calibrationProgressPct: number;
  onStartCalibration: () => void;
  onCancelCalibration: () => void;
  onResetBaseline: () => void;
  // Demo mode
  demo: DemoSignalsState;
  onUpdateDemo: (partial: Partial<DemoSignalsState>) => void;
}

export function SetupDevicesView(props: SetupDevicesViewProps) {
  const camOk = props.cameraState.status === 'connected';
  const motionOk = props.motionStatus === 'connected';
  const micOk = props.micStatus === 'connected';

  // Circular SVG progress ring math for 30s calibration
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (props.calibrationProgressPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Privacy Notice */}
      <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-xs text-[#0B2545]">
        <Lock className="h-4 w-4 shrink-0 text-[#13A89E]" />
        <p>
          <strong className="font-semibold">Privacy:</strong> All processing stays on this laptop. No video or audio is stored.
        </p>
      </div>

      {/* Hardware Grid: Camera + Movement Sensor */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Camera (ESP32-CAM) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Camera className="h-5 w-5 text-[#13A89E]" />
              <div>
                <h2 className="text-base font-semibold text-[#0B2545]">Camera (ESP32-CAM)</h2>
                <p className="text-xs text-slate-500">
                  Streams live MJPEG from <span className="font-mono">http://&lt;IP&gt;:81/stream</span>
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                camOk
                  ? 'bg-emerald-50 text-[#2E9E5B]'
                  : props.cameraState.status === 'error'
                    ? 'bg-red-50 text-[#D64545]'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  camOk
                    ? 'bg-[#2E9E5B]'
                    : props.cameraState.status === 'error'
                      ? 'bg-[#D64545]'
                      : 'bg-slate-400'
                }`}
              />
              {camOk ? 'Connected' : props.cameraState.status === 'error' ? 'Error' : 'Offline'}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              props.onConnectEsp32();
            }}
            className="space-y-3"
          >
            <div>
              <label htmlFor="esp32-ip" className="block text-xs font-medium text-[#0B2545]">
                ESP32-CAM IP Address
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  id="esp32-ip"
                  type="text"
                  value={props.ipAddress}
                  onChange={(e) => props.onChangeIp(e.target.value)}
                  placeholder="192.168.43.120"
                  className="flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 font-mono text-xs text-[#0B2545] focus:border-[#13A89E] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f8f86]"
                >
                  Connect
                </button>
                <button
                  type="button"
                  onClick={props.onReconnectEsp32}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0B2545] hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reconnect</span>
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Phone hotspot, laptop and ESP32-CAM must be on the same Wi-Fi.
              </p>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={props.onConnectWebcam}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-slate-200/70"
            >
              <Laptop className="h-3.5 w-3.5 text-[#13A89E]" />
              <span>Use Laptop Webcam</span>
            </button>
            {camOk && (
              <button
                type="button"
                onClick={props.onDisconnectCamera}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-[#D64545] hover:bg-red-100"
              >
                Disconnect Camera
              </button>
            )}
          </div>

          {props.cameraState.error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#D64545]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{props.cameraState.error}</span>
            </div>
          )}

          {/* Face Landmarker / Demo fallback slider */}
          <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0B2545]">Face Tension Signal</span>
              <span className="font-mono tabular-nums text-slate-600">
                Score: {props.faceScore} / 100
              </span>
            </div>
            {props.faceUsingFallback ? (
              <div className="mt-2 space-y-1.5">
                <p className="font-medium text-amber-800">
                  Face signal: demo mode (MediaPipe unavailable or blocked by stream CORS)
                </p>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={props.faceFallbackScore}
                  onChange={(e) => props.onChangeFaceFallbackScore(Number(e.target.value))}
                  className="w-full accent-[#13A89E]"
                  aria-label="Face signal demo mode slider"
                />
              </div>
            ) : (
              <p className="mt-1 text-slate-600">
                {props.faceModelStatus === 'ready'
                  ? 'MediaPipe Face Landmarker active (brow-lowering, eye-squeeze, mouth-tension).'
                  : 'Connect camera to start MediaPipe Face Landmarker.'}
              </p>
            )}
          </div>
        </section>

        {/* Movement Sensor (MPU6050 on Arduino Uno USB) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-5 w-5 text-[#13A89E]" />
              <div>
                <h2 className="text-base font-semibold text-[#0B2545]">
                  Movement Sensor (MPU6050 on Arduino Uno)
                </h2>
                <p className="text-xs text-slate-500">
                  Web Serial API (<span className="font-mono">115200</span> baud) · JSON lines every 100 ms
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                motionOk
                  ? 'bg-emerald-50 text-[#2E9E5B]'
                  : props.motionStatus === 'error'
                    ? 'bg-red-50 text-[#D64545]'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  motionOk
                    ? 'bg-[#2E9E5B]'
                    : props.motionStatus === 'error'
                      ? 'bg-[#D64545]'
                      : 'bg-slate-400'
                }`}
              />
              {motionOk ? 'Connected' : props.motionStatus === 'error' ? 'Error' : 'Offline'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {motionOk ? (
              <button
                type="button"
                onClick={props.onDisconnectMotion}
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#D64545] hover:bg-red-100"
              >
                Disconnect MPU6050
              </button>
            ) : (
              <button
                type="button"
                onClick={props.onConnectMotion}
                disabled={props.motionStatus === 'connecting'}
                className="rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143763] disabled:opacity-60"
              >
                {props.motionStatus === 'connecting' ? 'Connecting…' : 'Connect MPU6050 (USB)'}
              </button>
            )}

            {!props.isWebSerialSupported && (
              <span className="text-xs font-medium text-amber-800">
                Web Serial needs Chrome or Edge
              </span>
            )}
          </div>

          {props.motionError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#D64545]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{props.motionError}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-[#F5F8FA] p-3">
            <div>
              <p className="text-[11px] text-slate-500">State</p>
              <p className="mt-0.5 font-mono text-sm font-bold uppercase text-[#0B2545]">
                {props.movementState}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Motion Value</p>
              <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#0B2545]">
                {props.movementRawValue.toFixed(3)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Signal Score</p>
              <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#0B2545]">
                {props.movementScore} / 100
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Expected serial line: <span className="font-mono text-[#0B2545]">{`{"state":"still","motion":0.012}`}</span>
          </p>
        </section>
      </div>

      {/* Sound + Baseline Calibration */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Sound (Laptop Microphone) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Mic className="h-5 w-5 text-[#13A89E]" />
              <div>
                <h2 className="text-base font-semibold text-[#0B2545]">
                  Sound Monitor (Laptop Microphone)
                </h2>
                <p className="text-xs text-slate-500">
                  Local Web Audio API AnalyserNode · Classifies quiet / normal / distress
                </p>
              </div>
            </div>

            <span
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                micOk ? 'bg-emerald-50 text-[#2E9E5B]' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {micOk ? 'Listening Locally' : 'Off'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {micOk ? (
              <button
                type="button"
                onClick={props.onStopMic}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#D64545] hover:bg-red-100"
              >
                <MicOff className="h-3.5 w-3.5" />
                <span>Stop Microphone</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={props.onStartMic}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f8f86]"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Enable Microphone</span>
              </button>
            )}
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              Loudness: {props.soundScore} / 100 · {props.soundState}
            </span>
          </div>

          {props.micError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#D64545]">
              {props.micError}
            </div>
          )}

          <p className="text-xs text-slate-500">
            Audio is analyzed in memory in real time and never recorded, saved, or uploaded.
          </p>
        </section>

        {/* 30-Second Patient Baseline Calibration */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Timer className="h-5 w-5 text-[#13A89E]" />
              <div>
                <h2 className="text-base font-semibold text-[#0B2545]">
                  Patient Baseline Calibration ({props.patientLabel})
                </h2>
                <p className="text-xs text-slate-500">
                  Records 30 seconds of calm resting signals so alerts flag CHANGE from baseline
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Progress Ring */}
            <div className="relative flex h-16 w-16 items-center justify-center shrink-0">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  stroke="#E2E8F0"
                  strokeWidth="5"
                  fill="none"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  stroke="#13A89E"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={props.isCalibrating ? strokeDashoffset : props.currentBaseline ? 0 : circumference}
                  className="transition-all duration-200"
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold tabular-nums text-[#0B2545]">
                {props.isCalibrating
                  ? `${props.calibrationSecondsLeft}s`
                  : props.currentBaseline
                    ? 'Ready'
                    : '30s'}
              </span>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {props.isCalibrating ? (
                  <button
                    type="button"
                    onClick={props.onCancelCalibration}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B2545] hover:bg-slate-50"
                  >
                    Cancel Calibration
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={props.onStartCalibration}
                    className="rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143763]"
                  >
                    Start calibration
                  </button>
                )}

                {props.currentBaseline && !props.isCalibrating && (
                  <button
                    type="button"
                    onClick={props.onResetBaseline}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {props.currentBaseline ? (
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-600 tabular-nums">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E5B]" />
                  <span>
                    Face {props.currentBaseline.face.mean}±{props.currentBaseline.face.stdDev} · Move{' '}
                    {props.currentBaseline.movement.mean}±{props.currentBaseline.movement.stdDev} · Sound{' '}
                    {props.currentBaseline.sound.mean}±{props.currentBaseline.sound.stdDev}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No baseline recorded for {props.patientLabel} yet (using default safe thresholds).
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Demo Mode Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-[#E0A100]" />
            <div>
              <h2 className="text-base font-semibold text-[#0B2545]">
                Demo Mode (Simulate Face, Movement & Sound)
              </h2>
              <p className="text-xs text-slate-500">
                Demonstrate the 3-second sustained baseline check, MILD, URGENT, sound chime, and SMS flow without hardware
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => props.onUpdateDemo({ enabled: !props.demo.enabled })}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              props.demo.enabled
                ? 'bg-[#E0A100] text-[#0B2545]'
                : 'border border-slate-300 bg-[#F5F8FA] text-[#0B2545] hover:bg-slate-200/70'
            }`}
          >
            {props.demo.enabled ? 'Demo Mode: ON' : 'Enable Demo Mode'}
          </button>
        </div>

        {props.demo.enabled && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Quick Presets:</span>
              <button
                type="button"
                onClick={() =>
                  props.onUpdateDemo({
                    faceScore: 10,
                    movementScore: 8,
                    movementState: 'still',
                    soundScore: 12,
                  })
                }
                className="rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-slate-200/70"
              >
                Calm Resting
              </button>
              <button
                type="button"
                onClick={() =>
                  props.onUpdateDemo({
                    faceScore: 72,
                    movementScore: 12,
                    movementState: 'still',
                    soundScore: 15,
                  })
                }
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
              >
                Trigger MILD (1 Signal Up · Wait 3s)
              </button>
              <button
                type="button"
                onClick={() =>
                  props.onUpdateDemo({
                    faceScore: 78,
                    movementScore: 74,
                    movementState: 'restless',
                    soundScore: 68,
                  })
                }
                className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-[#D64545] hover:bg-red-100"
              >
                Trigger URGENT (Multi-Signal · Wait 3s)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] p-3">
                <div className="flex justify-between text-xs font-medium text-[#0B2545]">
                  <label htmlFor="demo-face">Simulated Face Tension</label>
                  <span className="font-mono tabular-nums">{props.demo.faceScore}</span>
                </div>
                <input
                  id="demo-face"
                  type="range"
                  min={0}
                  max={100}
                  value={props.demo.faceScore}
                  onChange={(e) => props.onUpdateDemo({ faceScore: Number(e.target.value) })}
                  className="mt-2 w-full accent-[#13A89E]"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] p-3">
                <div className="flex justify-between text-xs font-medium text-[#0B2545]">
                  <label htmlFor="demo-move">Simulated Movement</label>
                  <span className="font-mono tabular-nums">
                    {props.demo.movementState} ({props.demo.movementScore})
                  </span>
                </div>
                <input
                  id="demo-move"
                  type="range"
                  min={0}
                  max={100}
                  value={props.demo.movementScore}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    const state: MovementStateLabel =
                      val >= 72 ? 'jerky' : val >= 40 ? 'restless' : 'still';
                    props.onUpdateDemo({ movementScore: val, movementState: state });
                  }}
                  className="mt-2 w-full accent-[#0B2545]"
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] p-3">
                <div className="flex justify-between text-xs font-medium text-[#0B2545]">
                  <label htmlFor="demo-sound">Simulated Sound Level</label>
                  <span className="font-mono tabular-nums">{props.demo.soundScore}</span>
                </div>
                <input
                  id="demo-sound"
                  type="range"
                  min={0}
                  max={100}
                  value={props.demo.soundScore}
                  onChange={(e) => props.onUpdateDemo({ soundScore: Number(e.target.value) })}
                  className="mt-2 w-full accent-[#0284C7]"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
