import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAlertEngine } from '../hooks/useAlertEngine';
import { useBaseline } from '../hooks/useBaseline';
import { useCamera } from '../hooks/useCamera';
import { useFaceLandmarks } from '../hooks/useFaceLandmarks';
import { useMicrophone } from '../hooks/useMicrophone';
import { useMotionSerial } from '../hooks/useMotionSerial';
import { fetchBackendHealth } from '../services/alertApi';
import {
  AlertContactsConfig,
  DemoSignalsState,
  FaceStateLabel,
  MovementStateLabel,
  SoundStateLabel,
} from '../types/carecue';

const CONTACTS_STORAGE_KEY = 'carecue_contacts_v1';
const PATIENT_STORAGE_KEY = 'carecue_patient_label_v1';

const DEFAULT_CONTACTS: AlertContactsConfig = {
  caregiverName: 'Primary Caregiver',
  primaryPhone: '+91',
  secondaryPhone: '',
  sendSmsOnEmergency: true,
  cooldownMinutes: 2,
  soundAlertEnabled: true,
};

function loadContacts(): AlertContactsConfig {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTACTS;
    const parsed = JSON.parse(raw) as AlertContactsConfig & { sendSmsOnUrgent?: boolean };
    return {
      ...DEFAULT_CONTACTS,
      ...parsed,
      sendSmsOnEmergency:
        parsed.sendSmsOnEmergency ?? parsed.sendSmsOnUrgent ?? DEFAULT_CONTACTS.sendSmsOnEmergency,
    };
  } catch {
    return DEFAULT_CONTACTS;
  }
}

export interface CareCueContextValue {
  patientLabel: string;
  setPatientLabel: (next: string) => void;
  contacts: AlertContactsConfig;
  setContacts: (next: AlertContactsConfig) => void;
  twilioConfigured: boolean;
  camera: ReturnType<typeof useCamera>;
  face: ReturnType<typeof useFaceLandmarks>;
  motion: ReturnType<typeof useMotionSerial>;
  mic: ReturnType<typeof useMicrophone>;
  baseline: ReturnType<typeof useBaseline>;
  engine: ReturnType<typeof useAlertEngine>;
  demo: DemoSignalsState;
  updateDemo: (partial: Partial<DemoSignalsState>) => void;
  faceFallbackScore: number;
  setFaceFallbackScore: (val: number) => void;
  effectiveFaceScore: number;
  effectiveFaceState: FaceStateLabel;
  effectiveMovementScore: number;
  effectiveMovementState: MovementStateLabel;
  effectiveSoundScore: number;
  effectiveSoundState: SoundStateLabel;
  setupGuideOpen: boolean;
  setSetupGuideOpen: (open: boolean) => void;
}

const CareCueContext = createContext<CareCueContextValue | null>(null);

export function CareCueProvider({ children }: { children: React.ReactNode }) {
  const [patientLabel, setPatientLabelState] = useState<string>(() => {
    try {
      return localStorage.getItem(PATIENT_STORAGE_KEY) || 'Bed 04';
    } catch {
      return 'Bed 04';
    }
  });

  const [contacts, setContactsState] = useState<AlertContactsConfig>(loadContacts);
  const [twilioConfigured, setTwilioConfigured] = useState(false);
  const [setupGuideOpen, setSetupGuideOpen] = useState(false);
  const [faceFallbackScore, setFaceFallbackScore] = useState(12);

  const [demo, setDemo] = useState<DemoSignalsState>({
    enabled: false,
    faceScore: 10,
    movementScore: 8,
    movementState: 'still',
    soundScore: 12,
  });

  useEffect(() => {
    fetchBackendHealth().then((h) => setTwilioConfigured(h.twilioConfigured));
  }, []);

  const setPatientLabel = (next: string) => {
    const cleaned = next.trim() || 'Bed 04';
    setPatientLabelState(cleaned);
    try {
      localStorage.setItem(PATIENT_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
  };

  const setContacts = (next: AlertContactsConfig) => {
    setContactsState(next);
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const updateDemo = (partial: Partial<DemoSignalsState>) => {
    setDemo((prev) => ({ ...prev, ...partial }));
  };

  const camera = useCamera();
  const face = useFaceLandmarks({
    cameraState: camera.cameraState,
    imgRef: camera.imgRef,
    videoRef: camera.videoRef,
  });
  const motion = useMotionSerial();

  const effectiveFaceScore = demo.enabled
    ? demo.faceScore
    : face.faceOverlayUnavailable
      ? faceFallbackScore
      : face.faceTension;

  const effectiveFaceState: FaceStateLabel =
    demo.enabled || face.faceOverlayUnavailable
      ? effectiveFaceScore >= 55
        ? 'tension'
        : effectiveFaceScore >= 30
          ? 'elevated'
          : 'relaxed'
      : face.faceState;

  const effectiveMovementScore = demo.enabled ? demo.movementScore : motion.movementScore;
  const effectiveMovementState = demo.enabled ? demo.movementState : motion.movementState;

  const [soundShadow, setSoundShadow] = useState(0);
  const baseline = useBaseline(patientLabel, {
    face: effectiveFaceScore,
    movement: effectiveMovementScore,
    sound: demo.enabled ? demo.soundScore : soundShadow,
  });

  const mic = useMicrophone(
    baseline.currentBaseline?.sound.mean ?? 12,
    baseline.currentBaseline?.sound.stdDev ?? 6
  );

  useEffect(() => {
    setSoundShadow(mic.soundScore);
  }, [mic.soundScore]);

  const effectiveSoundScore = demo.enabled ? demo.soundScore : mic.soundScore;
  const effectiveSoundState: SoundStateLabel = demo.enabled
    ? demo.soundScore >= 50
      ? 'distress'
      : demo.soundScore >= 20
        ? 'normal'
        : 'quiet'
    : mic.soundState;

  const engine = useAlertEngine({
    patientLabel,
    faceScore: effectiveFaceScore,
    faceState: effectiveFaceState,
    movementScore: effectiveMovementScore,
    movementState: effectiveMovementState,
    soundScore: effectiveSoundScore,
    soundState: effectiveSoundState,
    baseline: baseline.currentBaseline,
    contacts,
    isDemo: demo.enabled,
  });

  return (
    <CareCueContext.Provider
      value={{
        patientLabel,
        setPatientLabel,
        contacts,
        setContacts,
        twilioConfigured,
        camera,
        face,
        motion,
        mic,
        baseline,
        engine,
        demo,
        updateDemo,
        faceFallbackScore,
        setFaceFallbackScore,
        effectiveFaceScore,
        effectiveFaceState,
        effectiveMovementScore,
        effectiveMovementState,
        effectiveSoundScore,
        effectiveSoundState,
        setupGuideOpen,
        setSetupGuideOpen,
      }}
    >
      {children}
    </CareCueContext.Provider>
  );
}

export function useCareCue(): CareCueContextValue {
  const ctx = useContext(CareCueContext);
  if (!ctx) {
    throw new Error('useCareCue must be used inside CareCueProvider');
  }
  return ctx;
}
