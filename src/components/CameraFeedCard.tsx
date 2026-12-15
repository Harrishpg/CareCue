import { Camera, Settings, VideoOff } from 'lucide-react';
import { RefObject } from 'react';
import { CameraHookState } from '../types/carecue';

interface CameraFeedCardProps {
  cameraState: CameraHookState;
  imgRef: RefObject<HTMLImageElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  overlayCanvasRef: RefObject<HTMLCanvasElement | null>;
  onEsp32Loaded: () => void;
  onEsp32Error: () => void;
  onGoToSetup: () => void;
  faceModelStatus: 'idle' | 'loading' | 'ready' | 'fallback';
  faceDetected: boolean;
  demoEnabled: boolean;
}

export function CameraFeedCard({
  cameraState,
  imgRef,
  videoRef,
  overlayCanvasRef,
  onEsp32Loaded,
  onEsp32Error,
  onGoToSetup,
  faceModelStatus,
  faceDetected,
  demoEnabled,
}: CameraFeedCardProps) {
  const isConnected = cameraState.status === 'connected';
  const isEsp32 = cameraState.sourceMode === 'esp32';
  const isWebcam = cameraState.sourceMode === 'webcam';

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 sm:p-5 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[#0B2545]">Bedside Camera Feed</h2>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                isConnected
                  ? 'text-[#2E9E5B]'
                  : cameraState.status === 'error'
                    ? 'text-[#D64545]'
                    : 'text-slate-500'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected
                    ? 'bg-[#2E9E5B]'
                    : cameraState.status === 'error'
                      ? 'bg-[#D64545]'
                      : 'bg-slate-300'
                }`}
                aria-hidden="true"
              />
              {isConnected
                ? isEsp32
                  ? `ESP32-CAM (${cameraState.ipAddress})`
                  : 'Laptop Webcam'
                : cameraState.status === 'connecting'
                  ? 'Connecting…'
                  : cameraState.status === 'error'
                    ? 'Disconnected / Blocked'
                    : 'Not Connected'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            All processing stays on this laptop. No video or audio is stored.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToSetup}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-slate-200/70 transition-colors"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Configure Camera</span>
        </button>
      </div>

      {/* Camera Viewport */}
      <div className="relative mt-3.5 aspect-video w-full flex-1 overflow-hidden rounded-xl border border-slate-200 bg-[#0B2545]">
        {isEsp32 && cameraState.streamUrl && (
          <img
            ref={imgRef}
            src={cameraState.streamUrl}
            crossOrigin="anonymous"
            alt="ESP32-CAM live bedside video stream"
            onLoad={onEsp32Loaded}
            onError={onEsp32Error}
            className={`h-full w-full object-cover ${isConnected ? 'block' : 'hidden'}`}
          />
        )}

        <video
          ref={videoRef}
          playsInline
          muted
          className={`h-full w-full object-cover ${isWebcam && isConnected ? 'block' : 'hidden'}`}
        />

        <canvas
          ref={overlayCanvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            isConnected && faceModelStatus === 'ready' ? 'block' : 'hidden'
          }`}
        />

        {!isConnected && (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-slate-200">
            {cameraState.status === 'error' ? (
              <>
                <VideoOff className="h-9 w-9 text-[#D64545]" />
                <p className="mt-2.5 text-sm font-semibold text-white">Camera Not Connected</p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-300">
                  {cameraState.error}
                </p>
              </>
            ) : cameraState.status === 'connecting' ? (
              <p className="text-sm font-medium text-white">
                Connecting to {isEsp32 ? `http://${cameraState.ipAddress}:81/stream` : 'camera'}…
              </p>
            ) : (
              <>
                <Camera className="h-9 w-9 text-slate-400" />
                <p className="mt-2.5 text-sm font-semibold text-white">
                  {demoEnabled ? 'Demo Mode Active (No Live Camera)' : 'No Camera Connected'}
                </p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-300">
                  Connect your ESP32-CAM IP address or laptop webcam in Setup / Devices to view live bedside video and MediaPipe face tracking.
                </p>
              </>
            )}

            <button
              type="button"
              onClick={onGoToSetup}
              className="mt-4 rounded-lg bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f8f86]"
            >
              Open Setup / Devices
            </button>
          </div>
        )}

        {isConnected && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 py-2.5 text-xs text-white flex items-center justify-between">
            <span>
              {faceModelStatus === 'ready'
                ? faceDetected
                  ? 'MediaPipe Face Landmarker: Face tracked'
                  : 'MediaPipe Face Landmarker: Searching for face'
                : faceModelStatus === 'loading'
                  ? 'Loading MediaPipe Face Landmarker…'
                  : 'Face overlay unavailable · Face signal: demo mode'}
            </span>
            <span className="font-mono text-[11px] text-slate-200">Local only</span>
          </div>
        )}
      </div>
    </div>
  );
}
