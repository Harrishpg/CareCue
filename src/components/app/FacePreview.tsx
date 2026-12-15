import { AlertCircle, Camera, Laptop, Lock, VideoOff } from 'lucide-react';
import { useCareCue } from '../../context/CareCueContext';

export function FacePreview() {
  const { camera, face } = useCareCue();
  const isConnected = camera.cameraState.status === 'connected';
  const isEsp32 = camera.cameraState.sourceMode === 'esp32';
  const isWebcam = camera.cameraState.sourceMode === 'webcam';

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0B2545]">
            A) Camera &amp; Face Preview (ESP32-CAM)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            IP stream at <span className="font-mono">http://&lt;IP&gt;:81/stream</span> · 10 FPS MediaPipe Face Landmarker
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
          <Lock className="h-3.5 w-3.5 text-[#13A89E]" />
          <span>Video stays on this laptop</span>
        </div>
      </div>

      {/* IP input + Connect */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          camera.connectEsp32();
        }}
        className="mt-3.5 flex flex-wrap items-center gap-2"
      >
        <label htmlFor="preview-esp-ip" className="sr-only">
          ESP32-CAM IP address
        </label>
        <input
          id="preview-esp-ip"
          type="text"
          value={camera.ipAddress}
          onChange={(e) => camera.updateIpAddress(e.target.value)}
          placeholder="192.168.43.120"
          className="flex-1 min-w-[160px] rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 font-mono text-xs text-[#0B2545] focus:border-[#13A89E] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f8f86]"
        >
          Connect
        </button>
        {isConnected ? (
          <button
            type="button"
            onClick={camera.disconnectCamera}
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#D64545] hover:bg-red-100"
          >
            Disconnect
          </button>
        ) : (
          <button
            type="button"
            onClick={camera.connectWebcamFallback}
            title="Test using laptop webcam"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 text-xs font-medium text-[#0B2545] hover:bg-slate-200/70"
          >
            <Laptop className="h-3.5 w-3.5 text-[#13A89E]" />
            <span>Webcam</span>
          </button>
        )}
      </form>

      {/* Status chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium ${
            isConnected
              ? 'border-[#2E9E5B]/40 bg-[#2E9E5B]/10 text-[#2E9E5B]'
              : 'border-slate-200 bg-[#F5F8FA] text-slate-600'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-[#2E9E5B]' : 'bg-slate-400'}`}
          />
          {isConnected ? 'Stream connected' : 'Stream not connected'}
        </span>

        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium ${
            face.faceDetected
              ? 'border-[#13A89E]/40 bg-[#13A89E]/10 text-[#0B2545]'
              : 'border-slate-200 bg-[#F5F8FA] text-slate-600'
          }`}
        >
          {face.faceDetected ? 'Face detected' : 'Face not detected'}
        </span>

        <span className="rounded-md border border-slate-200 bg-[#F5F8FA] px-2.5 py-1 font-mono tabular-nums text-slate-600">
          {face.fps} FPS
        </span>
      </div>

      {/* Camera Viewport + Face Overlay Canvas */}
      <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0B2545]">
        {isEsp32 && camera.cameraState.streamUrl && (
          <img
            ref={camera.imgRef}
            src={camera.cameraState.streamUrl}
            crossOrigin="anonymous"
            alt="ESP32-CAM preview stream"
            onLoad={camera.handleEsp32Loaded}
            onError={camera.handleEsp32Error}
            className={`h-full w-full object-cover ${isConnected ? 'block' : 'hidden'}`}
          />
        )}

        <video
          ref={camera.videoRef}
          playsInline
          muted
          className={`h-full w-full object-cover ${isWebcam && isConnected ? 'block' : 'hidden'}`}
        />

        <canvas
          ref={face.overlayCanvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            isConnected && !face.faceOverlayUnavailable ? 'block' : 'hidden'
          }`}
        />

        {!isConnected && (
          <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center text-slate-200">
            {camera.cameraState.status === 'error' ? (
              <>
                <VideoOff className="h-8 w-8 text-[#D64545]" />
                <p className="mt-2 text-xs font-semibold text-white">Camera Stream Error</p>
                <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-slate-300">
                  {camera.cameraState.error}
                </p>
              </>
            ) : camera.cameraState.status === 'connecting' ? (
              <p className="text-xs font-medium text-white">
                Connecting to {isEsp32 ? `http://${camera.cameraState.ipAddress}:81/stream` : 'webcam'}…
              </p>
            ) : (
              <>
                <Camera className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs font-medium text-white">
                  Enter ESP32-CAM IP and click Connect
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Phone hotspot, laptop and ESP32-CAM must share Wi-Fi
                </p>
              </>
            )}
          </div>
        )}

        {/* Overlay Status / Warning Prompts */}
        {isConnected && face.noFaceFor3s && !face.faceOverlayUnavailable && (
          <div className="absolute inset-x-3 bottom-3 rounded-lg bg-[#0B2545]/90 px-3 py-2 text-center text-xs font-semibold text-amber-200">
            Move the camera so the face is visible
          </div>
        )}

        {isConnected && face.faceOverlayUnavailable && (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#0B2545]/90 px-3 py-1.5 text-[11px] text-slate-200">
            <AlertCircle className="h-3.5 w-3.5 text-[#E0A100]" />
            <span>Face overlay unavailable</span>
          </div>
        )}
      </div>

      {/* Approximate Face Tension Meter 0..100 */}
      <div className="mt-3.5 rounded-lg border border-slate-200 bg-[#F5F8FA] p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#0B2545]">
            Face tension <span className="font-normal text-slate-500">(approximate)</span>
          </span>
          <span className="font-mono font-bold tabular-nums text-[#0B2545]">
            {face.faceTension} / 100
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full transition-all duration-150 ${
              face.faceTension >= 55
                ? 'bg-[#D64545]'
                : face.faceTension >= 30
                  ? 'bg-[#E0A100]'
                  : 'bg-[#13A89E]'
            }`}
            style={{ width: `${face.faceTension}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">{face.faceDetail}</p>
      </div>
    </section>
  );
}
