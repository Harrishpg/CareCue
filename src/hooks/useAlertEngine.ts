import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildSmsUrl,
  buildWhatsAppUrl,
  formatSmsBody,
  isValidE164,
  rewriteAlertReason,
  sendAlertSms,
} from '../services/alertApi';
import {
  AlertContactsConfig,
  AlertLevel,
  CareCueAlertEvent,
  CombinedScorePoint,
  FaceStateLabel,
  MovementStateLabel,
  PatientBaseline,
  SignalSamplePoint,
  SmsDeliveryStatus,
  SoundStateLabel,
} from '../types/carecue';
import { playUrgentAlertSound } from '../utils/audioAlerts';

const HISTORY_STORAGE_KEY = 'carecue_alert_history_v1';
const SUSTAINED_MS = 3000;
const ALERT_THRESHOLD_SCORE = 45;
const MAX_CHART_POINTS = 120; // 2 minutes at 1 point/sec
const MAX_SPARKLINE_POINTS = 30;
const MAX_HISTORY_ITEMS = 200;

function formatClock(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function loadHistory(): CareCueAlertEvent[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Omit<CareCueAlertEvent, 'level'> & { level: string }>;
    // Normalize any legacy URGENT records cleanly to EMERGENCY
    return parsed.map((ev) => ({
      ...ev,
      level: ev.level === 'URGENT' ? 'EMERGENCY' : (ev.level as AlertLevel),
    }));
  } catch {
    return [];
  }
}

export interface AlertEngineInput {
  patientLabel: string;
  faceScore: number;
  faceState: FaceStateLabel;
  movementScore: number;
  movementState: MovementStateLabel;
  soundScore: number;
  soundState: SoundStateLabel;
  baseline: PatientBaseline | null;
  contacts: AlertContactsConfig;
  isDemo: boolean;
}

export function useAlertEngine(input: AlertEngineInput) {
  const [alertLevel, setAlertLevel] = useState<AlertLevel>('CALM');
  const [discomfortScore, setDiscomfortScore] = useState(0);
  const [confidence, setConfidence] = useState(72);
  const [reason, setReason] = useState('All monitored signals within baseline. Patient appears calm.');
  const [reasonSource, setReasonSource] = useState<'template' | 'gemini'>('template');

  const [faceUp, setFaceUp] = useState(false);
  const [movementUp, setMovementUp] = useState(false);
  const [soundUp, setSoundUp] = useState(false);

  const [combinedHistory, setCombinedHistory] = useState<CombinedScorePoint[]>([]);
  const [faceSparkline, setFaceSparkline] = useState<SignalSamplePoint[]>([]);
  const [movementSparkline, setMovementSparkline] = useState<SignalSamplePoint[]>([]);
  const [soundSparkline, setSoundSparkline] = useState<SignalSamplePoint[]>([]);

  const [alertHistory, setAlertHistory] = useState<CareCueAlertEvent[]>(loadHistory);
  const [smsFallbackBanner, setSmsFallbackBanner] = useState<{
    message: string;
    whatsappUrl: string;
    smsUrl: string;
  } | null>(null);

  const inputRef = useRef(input);
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  const smoothedScoreRef = useRef(0);
  const elevStartRef = useRef<{
    face: number | null;
    movement: number | null;
    sound: number | null;
  }>({ face: null, movement: null, sound: null });
  const prevLevelRef = useRef<AlertLevel>('CALM');
  const lastSmsSentAtRef = useRef<number>(0);
  const lastChartTickRef = useRef<number>(0);

  const saveHistory = useCallback((next: CareCueAlertEvent[]) => {
    setAlertHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  const dismissFallbackBanner = useCallback(() => {
    setSmsFallbackBanner(null);
  }, []);

  const dispatchEmergencySms = useCallback(
    async (params: {
      reasonPhrase: string;
      fullReason: string;
      confidenceVal: number;
      bypassCooldown?: boolean;
    }): Promise<{ smsStatus: SmsDeliveryStatus; smsDetail?: string }> => {
      const cur = inputRef.current;
      const now = Date.now();
      const cooldownMs = Math.max(1, cur.contacts.cooldownMinutes) * 60 * 1000;
      const elapsedSinceSms = now - lastSmsSentAtRef.current;

      if (!cur.contacts.sendSmsOnEmergency && !params.bypassCooldown) {
        return { smsStatus: 'disabled', smsDetail: 'Send SMS on EMERGENCY is turned off' };
      }
      if (!isValidE164(cur.contacts.primaryPhone)) {
        const msg = 'No valid E.164 caregiver phone number saved';
        const body = formatSmsBody({
          patient: cur.patientLabel,
          level: 'EMERGENCY',
          reason: params.reasonPhrase,
          confidence: params.confidenceVal,
        });
        setSmsFallbackBanner({
          message: `${msg}. Save a valid number in Alert contacts or use WhatsApp/SMS below.`,
          whatsappUrl: buildWhatsAppUrl(cur.contacts.primaryPhone || '', body),
          smsUrl: buildSmsUrl(cur.contacts.primaryPhone || '', body),
        });
        return { smsStatus: 'failed', smsDetail: msg };
      }
      if (!params.bypassCooldown && lastSmsSentAtRef.current > 0 && elapsedSinceSms < cooldownMs) {
        const waitSec = Math.ceil((cooldownMs - elapsedSinceSms) / 1000);
        return {
          smsStatus: 'skipped_cooldown',
          smsDetail: `Skipped by ${cur.contacts.cooldownMinutes} min cooldown (${waitSec}s left)`,
        };
      }

      const resp = await sendAlertSms({
        to: cur.contacts.primaryPhone,
        secondTo: cur.contacts.secondaryPhone || undefined,
        patient: cur.patientLabel,
        level: 'EMERGENCY',
        reason: params.reasonPhrase,
        confidence: params.confidenceVal,
      });

      if (resp.ok) {
        lastSmsSentAtRef.current = Date.now();
        setSmsFallbackBanner(null);
        return {
          smsStatus: 'sent',
          smsDetail: resp.sid ? `Twilio SID ${resp.sid.slice(0, 10)}…` : 'SMS delivered',
        };
      }

      const fallbackBody = formatSmsBody({
        patient: cur.patientLabel,
        level: 'EMERGENCY',
        reason: params.reasonPhrase,
        confidence: params.confidenceVal,
      });
      setSmsFallbackBanner({
        message:
          resp.error ||
          'Automated Twilio SMS unavailable. Use one-tap WhatsApp or SMS fallback below.',
        whatsappUrl: buildWhatsAppUrl(cur.contacts.primaryPhone, fallbackBody),
        smsUrl: buildSmsUrl(cur.contacts.primaryPhone, fallbackBody),
      });
      return {
        smsStatus: 'failed',
        smsDetail: resp.error || 'SMS delivery failed',
      };
    },
    []
  );

  // Manual red "Send emergency alert now" button handler available on every app page
  const triggerManualEmergencyAlert = useCallback(async () => {
    const cur = inputRef.current;
    const now = Date.now();
    playUrgentAlertSound(cur.contacts.soundAlertEnabled);

    const manualReason = 'Caregiver triggered manual emergency check alert.';
    const { smsStatus, smsDetail } = await dispatchEmergencySms({
      reasonPhrase: 'manual caregiver emergency alert',
      fullReason: manualReason,
      confidenceVal: 100,
      bypassCooldown: true,
    });

    const eventItem: CareCueAlertEvent = {
      id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      patientLabel: cur.patientLabel,
      level: 'EMERGENCY',
      reason: manualReason,
      reasonSource: 'template',
      confidence: 100,
      smsStatus,
      smsDetail,
      isDemo: cur.isDemo,
    };

    setAlertHistory((prev) => {
      const updated = [eventItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
      return updated;
    });
  }, [dispatchEmergencySms]);

  // Evaluation loop running at 250ms (4 Hz)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      const cur = inputRef.current;

      const faceThreshold = cur.baseline
        ? Math.max(cur.baseline.face.mean + Math.max(2 * cur.baseline.face.stdDev, 12), 34)
        : 40;
      const soundThreshold = cur.baseline
        ? Math.max(cur.baseline.sound.mean + Math.max(2 * cur.baseline.sound.stdDev, 14), 38)
        : 42;
      const moveThreshold = cur.baseline
        ? Math.max(cur.baseline.movement.mean + Math.max(2 * cur.baseline.movement.stdDev, 14), 38)
        : 40;

      const faceRawHigh = cur.faceScore >= faceThreshold;
      const moveRawHigh =
        cur.movementState === 'restless' ||
        cur.movementState === 'jerky' ||
        cur.movementScore >= moveThreshold;
      const soundRawHigh = cur.soundState === 'distress' || cur.soundScore >= soundThreshold;

      const updateSustained = (
        rawHigh: boolean,
        key: 'face' | 'movement' | 'sound'
      ): { up: boolean; durSec: number } => {
        if (rawHigh) {
          if (elevStartRef.current[key] === null) {
            elevStartRef.current[key] = now;
          }
          const elapsed = now - (elevStartRef.current[key] ?? now);
          return { up: elapsed >= SUSTAINED_MS, durSec: Math.round(elapsed / 1000) };
        } else {
          elevStartRef.current[key] = null;
          return { up: false, durSec: 0 };
        }
      };

      const fRes = updateSustained(faceRawHigh, 'face');
      const mRes = updateSustained(moveRawHigh, 'movement');
      const sRes = updateSustained(soundRawHigh, 'sound');

      setFaceUp(fRes.up);
      setMovementUp(mRes.up);
      setSoundUp(sRes.up);

      // Weighted fusion: face 40%, movement 30%, sound 30%, smoothed over ~2s
      const rawFusion = cur.faceScore * 0.4 + cur.movementScore * 0.3 + cur.soundScore * 0.3;
      const smoothed = smoothedScoreRef.current * 0.78 + rawFusion * 0.22;
      smoothedScoreRef.current = smoothed;
      const roundedScore = Math.round(smoothed);
      setDiscomfortScore(roundedScore);

      const activeCount = Number(fRes.up) + Number(mRes.up) + Number(sRes.up);
      const nextLevel: AlertLevel =
        activeCount >= 2 ? 'EMERGENCY' : activeCount === 1 ? 'MILD' : 'CALM';
      setAlertLevel(nextLevel);

      const activePhrases: string[] = [];
      if (fRes.up) activePhrases.push('grimace / brow tension');
      if (mRes.up) {
        activePhrases.push(
          cur.movementState === 'jerky' ? 'jerky arm movement' : 'restless movement'
        );
      }
      if (sRes.up) activePhrases.push('vocal distress');

      const maxDur = Math.max(fRes.durSec, mRes.durSec, sRes.durSec, 3);
      const shortSignalList = activePhrases.join(' + ');

      const quietParts: string[] = [];
      if (!fRes.up) quietParts.push('face relaxed');
      if (!mRes.up) quietParts.push('movement still');
      if (!sRes.up) quietParts.push('sound normal');

      const templateReason =
        nextLevel === 'CALM'
          ? 'All monitored signals within baseline. Signals do not suggest discomfort.'
          : `${shortSignalList.charAt(0).toUpperCase()}${shortSignalList.slice(
              1
            )} for ${maxDur} s${
              quietParts.length > 0 ? `, ${quietParts.join(', ')}` : ''
            }. Signals suggest discomfort — please check on the patient.`;

      const margins = [
        fRes.up ? Math.min(35, Math.max(8, cur.faceScore - faceThreshold + 15)) : 0,
        mRes.up ? Math.min(35, Math.max(8, cur.movementScore - moveThreshold + 18)) : 0,
        sRes.up ? Math.min(35, Math.max(8, cur.soundScore - soundThreshold + 15)) : 0,
      ];
      const computedConf =
        nextLevel === 'CALM'
          ? 90
          : Math.min(
              97,
              Math.max(58, Math.round(48 + activeCount * 15 + Math.max(...margins) * 0.6))
            );
      setConfidence(computedConf);

      if (nextLevel === 'CALM') {
        setReason(templateReason);
        setReasonSource('template');
      }

      if (now - lastChartTickRef.current >= 1000) {
        lastChartTickRef.current = now;
        const label = formatClock(now);
        setCombinedHistory((prev) => [
          ...prev.slice(-(MAX_CHART_POINTS - 1)),
          {
            timeLabel: label,
            timestamp: now,
            score: roundedScore,
            threshold: ALERT_THRESHOLD_SCORE,
          },
        ]);
        setFaceSparkline((prev) => [
          ...prev.slice(-(MAX_SPARKLINE_POINTS - 1)),
          { timeLabel: label, timestamp: now, value: Math.round(cur.faceScore) },
        ]);
        setMovementSparkline((prev) => [
          ...prev.slice(-(MAX_SPARKLINE_POINTS - 1)),
          { timeLabel: label, timestamp: now, value: Math.round(cur.movementScore) },
        ]);
        setSoundSparkline((prev) => [
          ...prev.slice(-(MAX_SPARKLINE_POINTS - 1)),
          { timeLabel: label, timestamp: now, value: Math.round(cur.soundScore) },
        ]);
      }

      const prevLevel = prevLevelRef.current;
      if (prevLevel !== nextLevel) {
        prevLevelRef.current = nextLevel;

        if (nextLevel === 'MILD' || nextLevel === 'EMERGENCY') {
          setReason(templateReason);
          setReasonSource('template');

          if (nextLevel === 'EMERGENCY') {
            playUrgentAlertSound(cur.contacts.soundAlertEnabled);
          }

          void (async () => {
            const rewritten = await rewriteAlertReason({
              patient: cur.patientLabel,
              level: nextLevel,
              faceScore: cur.faceScore,
              faceState: cur.faceState,
              movementScore: cur.movementScore,
              movementState: cur.movementState,
              soundScore: cur.soundScore,
              soundState: cur.soundState,
              durationSec: maxDur,
              templateReason,
            });

            if (prevLevelRef.current === nextLevel) {
              setReason(rewritten.reason);
              setReasonSource(rewritten.source);
            }

            let smsStatus: SmsDeliveryStatus = 'not_applicable';
            let smsDetail: string | undefined;

            if (nextLevel === 'EMERGENCY') {
              const smsResult = await dispatchEmergencySms({
                reasonPhrase: shortSignalList || rewritten.reason,
                fullReason: rewritten.reason,
                confidenceVal: computedConf,
              });
              smsStatus = smsResult.smsStatus;
              smsDetail = smsResult.smsDetail;
            }

            const eventItem: CareCueAlertEvent = {
              id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
              timestamp: now,
              patientLabel: cur.patientLabel,
              level: nextLevel,
              reason: rewritten.reason,
              reasonSource: rewritten.source,
              confidence: computedConf,
              smsStatus,
              smsDetail,
              isDemo: cur.isDemo,
            };

            setAlertHistory((prev) => {
              const updated = [eventItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
              try {
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
              } catch {
                // Ignore quota errors
              }
              return updated;
            });
          })();
        }
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [dispatchEmergencySms]);

  return {
    alertLevel,
    discomfortScore,
    alertThreshold: ALERT_THRESHOLD_SCORE,
    confidence,
    reason,
    reasonSource,
    faceUp,
    movementUp,
    soundUp,
    combinedHistory,
    faceSparkline,
    movementSparkline,
    soundSparkline,
    alertHistory,
    clearHistory,
    smsFallbackBanner,
    dismissFallbackBanner,
    triggerManualEmergencyAlert,
  };
}
