import { RefObject, useEffect, useRef, useState } from 'react';
import { faceLandmarkerService } from '../services/faceLandmarker';
import { CameraHookState, FaceStateLabel } from '../types/carecue';

export function useFaceLandmarks(params: {
  cameraState: CameraHookState;
  imgRef: RefObject<HTMLImageElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
}) {
  const { cameraState, imgRef, videoRef } = params;

  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [faceTension, setFaceTension] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);
  const [noFaceFor3s, setNoFaceFor3s] = useState(false);
  const [fps, setFps] = useState(0);
  const [faceOverlayUnavailable, setFaceOverlayUnavailable] = useState(false);
  const [modelStatus, setModelStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [faceDetail, setFaceDetail] = useState('Awaiting camera feed');

  const noFaceSinceRef = useRef<number | null>(null);
  const fpsTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    if (cameraState.status !== 'connected') {
      setFaceDetected(false);
      setNoFaceFor3s(false);
      setFps(0);
      setFaceTension(0);
      noFaceSinceRef.current = null;
      fpsTimestampsRef.current = [];
      if (overlayCanvasRef.current) {
        const ctx = overlayCanvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
      setFaceDetail('Awaiting camera feed');
      return;
    }

    let cancelled = false;
    let timer: number | null = null;

    const start = async () => {
      setModelStatus('loading');
      setFaceOverlayUnavailable(false);

      const res = await faceLandmarkerService.init();
      if (cancelled) return;

      if (!res.ready) {
        setModelStatus('unavailable');
        setFaceOverlayUnavailable(true);
        setFaceDetail('Face overlay unavailable');
        return;
      }

      setModelStatus('ready');
      noFaceSinceRef.current = Date.now();

      // Run MediaPipe Face Landmarker at ~10 fps (every 100ms)
      timer = window.setInterval(() => {
        if (cancelled) return;
        const sourceEl =
          cameraState.sourceMode === 'webcam' ? videoRef.current : imgRef.current;
        if (!sourceEl) return;

        const output = faceLandmarkerService.analyzeElement(sourceEl, overlayCanvasRef.current);
        if (!output) return;

        if (output.corsBlocked) {
          setFaceOverlayUnavailable(true);
          setModelStatus('unavailable');
          setFaceDetail('Face overlay unavailable (stream CORS restricted)');
          if (timer !== null) window.clearInterval(timer);
          return;
        }

        const now = Date.now();
        fpsTimestampsRef.current = fpsTimestampsRef.current
          .filter((t) => now - t <= 1000)
          .concat(now);
        setFps(fpsTimestampsRef.current.length);

        setFaceDetected(output.detected);
        if (output.detected) {
          noFaceSinceRef.current = null;
          setNoFaceFor3s(false);
          setFaceTension(output.score);
          setFaceDetail(
            `Brow ${output.browScore}% · Eye ${output.eyeSqueezeScore}% · Mouth ${output.mouthTensionScore}%`
          );
        } else {
          if (noFaceSinceRef.current === null) {
            noFaceSinceRef.current = now;
          }
          const elapsed = now - noFaceSinceRef.current;
          setNoFaceFor3s(elapsed >= 3000);
          setFaceTension((prev) => Math.max(0, Math.round(prev * 0.7)));
          setFaceDetail(
            elapsed >= 3000
              ? 'Move the camera so the face is visible'
              : 'Searching for face landmarks…'
          );
        }
      }, 100);
    };

    start();

    return () => {
      cancelled = true;
      if (timer !== null) window.clearInterval(timer);
    };
  }, [cameraState.status, cameraState.sourceMode, imgRef, videoRef]);

  const faceState: FaceStateLabel =
    faceTension >= 55 ? 'tension' : faceTension >= 30 ? 'elevated' : 'relaxed';

  return {
    overlayCanvasRef,
    faceTension,
    faceState,
    faceDetected,
    noFaceFor3s,
    fps,
    faceOverlayUnavailable,
    modelStatus,
    faceDetail,
  };
}
