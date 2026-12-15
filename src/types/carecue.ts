export type AlertLevel = 'CALM' | 'MILD' | 'EMERGENCY';

export type MovementStateLabel = 'still' | 'restless' | 'jerky';
export type SoundStateLabel = 'quiet' | 'normal' | 'distress';
export type FaceStateLabel = 'relaxed' | 'elevated' | 'tension';

export interface SignalBaselineStats {
  mean: number;
  stdDev: number;
}

export interface PatientBaseline {
  patientId: string;
  recordedAt: number;
  sampleCount: number;
  face: SignalBaselineStats;
  movement: SignalBaselineStats;
  sound: SignalBaselineStats;
}

export interface SignalSamplePoint {
  timeLabel: string;
  timestamp: number;
  value: number;
}

export interface CombinedScorePoint {
  timeLabel: string;
  timestamp: number;
  score: number;
  threshold: number;
}

export interface MotionChartPoint {
  timeLabel: string;
  timestamp: number;
  motion: number;
}

export interface CameraHookState {
  ipAddress: string;
  streamUrl: string;
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  sourceMode: 'esp32' | 'webcam' | 'none';
  error: string | null;
}

export interface MotionSerialReading {
  state: MovementStateLabel;
  motion: number;
  score: number;
  timestamp: number;
  rawLine: string;
}

export type SmsDeliveryStatus =
  | 'sent'
  | 'failed'
  | 'skipped_cooldown'
  | 'not_applicable'
  | 'disabled';

export interface CareCueAlertEvent {
  id: string;
  timestamp: number;
  patientLabel: string;
  level: AlertLevel;
  reason: string;
  reasonSource: 'template' | 'gemini';
  confidence: number;
  smsStatus: SmsDeliveryStatus;
  smsDetail?: string;
  isDemo: boolean;
}

export interface AlertContactsConfig {
  caregiverName: string;
  primaryPhone: string;
  secondaryPhone: string;
  sendSmsOnEmergency: boolean;
  cooldownMinutes: number;
  soundAlertEnabled: boolean;
}

export interface DemoSignalsState {
  enabled: boolean;
  faceScore: number;
  movementScore: number;
  movementState: MovementStateLabel;
  soundScore: number;
}

export interface WebSerialPort {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
}

export interface WebSerialNavigator extends Navigator {
  serial?: {
    requestPort(options?: {
      filters?: Array<{ usbVendorId?: number; usbProductId?: number }>;
    }): Promise<WebSerialPort>;
    getPorts(): Promise<WebSerialPort[]>;
  };
}
