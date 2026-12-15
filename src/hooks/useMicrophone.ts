import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundStateLabel } from '../types/carecue';

export function useMicrophone(baselineMean = 12, baselineStd = 6) {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>(
    'disconnected'
  );
  const [error, setError] = useState<string | null>(null);
  const [soundScore, setSoundScore] = useState(0);
  const [soundState, setSoundState] = useState<SoundStateLabel>('quiet');

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const loudSinceRef = useRef<number | null>(null);

  const baselineMeanRef = useRef(baselineMean);
  const baselineStdRef = useRef(baselineStd);
  useEffect(() => {
    baselineMeanRef.current = baselineMean;
    baselineStdRef.current = baselineStd;
  }, [baselineMean, baselineStd]);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    loudSinceRef.current = null;
    setStatus('disconnected');
    setSoundScore(0);
    setSoundState('quiet');
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setError('Web Audio microphone access is not supported in this browser.');
      return;
    }

    stop();
    setError(null);
    setStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API unavailable');
      }

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setStatus('connected');

      timerRef.current = window.setInterval(() => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(dataArray);

        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const normalized = (dataArray[i] - 128) / 128;
          sumSq += normalized * normalized;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        // Scale RMS cleanly into 0..100 loudness score
        const level = Math.min(100, Math.round(rms * 320));
        setSoundScore(level);

        const distressThreshold = Math.max(
          baselineMeanRef.current + Math.max(2 * baselineStdRef.current, 18),
          40
        );

        const now = Date.now();
        if (level >= distressThreshold) {
          if (loudSinceRef.current === null) {
            loudSinceRef.current = now;
          }
          if (now - loudSinceRef.current >= 1500) {
            setSoundState('distress');
          } else {
            setSoundState('normal');
          }
        } else {
          loudSinceRef.current = null;
          setSoundState(level >= 15 ? 'normal' : 'quiet');
        }
      }, 120);
    } catch (err) {
      stop();
      setStatus('error');
      setError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Allow microphone access in your browser settings.'
          : 'Unable to access laptop microphone.'
      );
    }
  }, [stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    status,
    error,
    soundScore,
    soundState,
    start,
    stop,
  };
}
