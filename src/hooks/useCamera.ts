import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraHookState } from '../types/carecue';

const LAST_IP_STORAGE_KEY = 'carecue_last_esp32_ip';

export function useCamera() {
  const [ipAddress, setIpAddress] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_IP_STORAGE_KEY) || '192.168.43.120';
    } catch {
      return '192.168.43.120';
    }
  });

  const [cameraState, setCameraState] = useState<CameraHookState>({
    ipAddress,
    streamUrl: '',
    status: 'disconnected',
    sourceMode: 'none',
    error: null,
  });

  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);

  const updateIpAddress = useCallback((nextIp: string) => {
    setIpAddress(nextIp);
    try {
      localStorage.setItem(LAST_IP_STORAGE_KEY, nextIp);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const stopWebcam = useCallback(() => {
    if (webcamStreamRef.current) {
      webcamStreamRef.current.getTracks().forEach((t) => t.stop());
      webcamStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const disconnectCamera = useCallback(() => {
    stopWebcam();
    setCameraState((prev) => ({
      ...prev,
      streamUrl: '',
      status: 'disconnected',
      sourceMode: 'none',
      error: null,
    }));
  }, [stopWebcam]);

  const connectEsp32 = useCallback(
    (overrideIp?: string) => {
      const targetIp = (overrideIp ?? ipAddress).trim();
      if (!targetIp) {
        setCameraState((prev) => ({
          ...prev,
          status: 'error',
          sourceMode: 'none',
          error: 'Enter the ESP32-CAM IP address (e.g. 192.168.43.120).',
        }));
        return;
      }

      updateIpAddress(targetIp);
      stopWebcam();

      const cleanedHost = targetIp
        .replace(/^https?:\/\//i, '')
        .replace(/:\d+.*$/, '')
        .replace(/\/.*$/, '');

      const streamUrl = `http://${cleanedHost}:81/stream`;

      if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
        setCameraState({
          ipAddress: cleanedHost,
          streamUrl,
          status: 'error',
          sourceMode: 'none',
          error:
            'Browsers block https:// pages from loading an http:// ESP32 camera. Run CareCue locally on http://localhost:3000 via "npm run dev", or use Laptop Webcam / Demo mode.',
        });
        return;
      }

      setCameraState({
        ipAddress: cleanedHost,
        streamUrl: `${streamUrl}?t=${Date.now()}`,
        status: 'connecting',
        sourceMode: 'esp32',
        error: null,
      });
    },
    [ipAddress, stopWebcam, updateIpAddress]
  );

  const connectWebcamFallback = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState((prev) => ({
        ...prev,
        status: 'error',
        sourceMode: 'none',
        error: 'Laptop webcam API is unavailable in this browser.',
      }));
      return;
    }

    stopWebcam();
    setCameraState((prev) => ({
      ...prev,
      streamUrl: '',
      status: 'connecting',
      sourceMode: 'webcam',
      error: null,
    }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      webcamStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState((prev) => ({
        ...prev,
        status: 'connected',
        sourceMode: 'webcam',
        error: null,
      }));
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow browser camera access and retry.'
          : 'Could not start laptop webcam.';
      setCameraState((prev) => ({
        ...prev,
        status: 'error',
        sourceMode: 'none',
        error: msg,
      }));
    }
  }, [stopWebcam]);

  const handleEsp32Loaded = useCallback(() => {
    setCameraState((prev) => ({
      ...prev,
      status: 'connected',
      sourceMode: 'esp32',
      error: null,
    }));
  }, []);

  const handleEsp32Error = useCallback(() => {
    setCameraState((prev) => ({
      ...prev,
      status: 'error',
      sourceMode: 'none',
      error: `Could not load ESP32-CAM stream at http://${prev.ipAddress}:81/stream. Phone hotspot, laptop and ESP32-CAM must be on the same Wi-Fi.`,
    }));
  }, []);

  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, [stopWebcam]);

  return {
    ipAddress,
    updateIpAddress,
    cameraState,
    connectEsp32,
    reconnectEsp32: () => connectEsp32(ipAddress),
    connectWebcamFallback,
    disconnectCamera,
    handleEsp32Loaded,
    handleEsp32Error,
    imgRef,
    videoRef,
  };
}
