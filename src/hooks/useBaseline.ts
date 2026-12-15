import { useCallback, useEffect, useRef, useState } from 'react';
import { PatientBaseline, SignalBaselineStats } from '../types/carecue';

const BASELINE_STORAGE_KEY = 'carecue_baselines_v1';
const CALIBRATION_DURATION_SEC = 30;

function computeStats(samples: number[]): SignalBaselineStats {
  if (samples.length === 0) return { mean: 10, stdDev: 5 };
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const variance =
    samples.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / samples.length;
  return {
    mean: Number(mean.toFixed(2)),
    stdDev: Number(Math.max(2, Math.sqrt(variance)).toFixed(2)),
  };
}

function loadAllBaselines(): Record<string, PatientBaseline> {
  try {
    const raw = localStorage.getItem(BASELINE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PatientBaseline>) : {};
  } catch {
    return {};
  }
}

export function useBaseline(
  patientId: string,
  liveScores: { face: number; movement: number; sound: number }
) {
  const [baselinesByPatient, setBaselinesByPatient] = useState<Record<string, PatientBaseline>>(
    loadAllBaselines
  );
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(CALIBRATION_DURATION_SEC);

  const liveScoresRef = useRef(liveScores);
  useEffect(() => {
    liveScoresRef.current = liveScores;
  }, [liveScores]);

  const samplesRef = useRef<{ face: number[]; movement: number[]; sound: number[] }>({
    face: [],
    movement: [],
    sound: [],
  });

  const normalizedKey = patientId.trim() || 'Bed 04';
  const currentBaseline: PatientBaseline | null = baselinesByPatient[normalizedKey] ?? null;

  const saveBaseline = useCallback((key: string, baseline: PatientBaseline) => {
    setBaselinesByPatient((prev) => {
      const next = { ...prev, [key]: baseline };
      try {
        localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const resetBaseline = useCallback(() => {
    setBaselinesByPatient((prev) => {
      const next = { ...prev };
      delete next[normalizedKey];
      try {
        localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, [normalizedKey]);

  const startCalibration = useCallback(() => {
    samplesRef.current = { face: [], movement: [], sound: [] };
    setSecondsRemaining(CALIBRATION_DURATION_SEC);
    setIsCalibrating(true);
  }, []);

  const cancelCalibration = useCallback(() => {
    setIsCalibrating(false);
    setSecondsRemaining(CALIBRATION_DURATION_SEC);
  }, []);

  useEffect(() => {
    if (!isCalibrating) return;

    const startTime = Date.now();
    const sampleInterval = window.setInterval(() => {
      const s = liveScoresRef.current;
      samplesRef.current.face.push(s.face);
      samplesRef.current.movement.push(s.movement);
      samplesRef.current.sound.push(s.sound);
    }, 250);

    const countdownInterval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, CALIBRATION_DURATION_SEC - elapsedSec);
      setSecondsRemaining(remaining);

      if (remaining === 0) {
        window.clearInterval(sampleInterval);
        window.clearInterval(countdownInterval);
        const captured = samplesRef.current;
        const baseline: PatientBaseline = {
          patientId: normalizedKey,
          recordedAt: Date.now(),
          sampleCount: captured.face.length,
          face: computeStats(captured.face),
          movement: computeStats(captured.movement),
          sound: computeStats(captured.sound),
        };
        saveBaseline(normalizedKey, baseline);
        setIsCalibrating(false);
      }
    }, 250);

    return () => {
      window.clearInterval(sampleInterval);
      window.clearInterval(countdownInterval);
    };
  }, [isCalibrating, normalizedKey, saveBaseline]);

  const progressPct = isCalibrating
    ? Math.round(((CALIBRATION_DURATION_SEC - secondsRemaining) / CALIBRATION_DURATION_SEC) * 100)
    : 0;

  return {
    currentBaseline,
    isCalibrating,
    secondsRemaining,
    progressPct,
    durationSeconds: CALIBRATION_DURATION_SEC,
    startCalibration,
    cancelCalibration,
    resetBaseline,
  };
}
