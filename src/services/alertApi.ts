import { AlertLevel } from '../types/carecue';

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

export function isValidE164(phone: string): boolean {
  return E164_REGEX.test(phone.trim());
}

/**
 * Masks a phone number like +919876543210 into +91 98••• ••210
 */
export function maskPhoneNumber(phone: string): string {
  const cleaned = phone.trim();
  if (!cleaned) return 'Not set';
  if (cleaned.length <= 6) return cleaned;

  const ccMatch = cleaned.match(/^(\+\d{1,3})(\d+)$/);
  if (!ccMatch) {
    return `${cleaned.slice(0, 3)}•••${cleaned.slice(-3)}`;
  }

  const [, cc, rest] = ccMatch;
  if (rest.length <= 5) {
    return `${cc} ${rest.slice(0, 1)}•••${rest.slice(-1)}`;
  }
  const firstTwo = rest.slice(0, 2);
  const lastThree = rest.slice(-3);
  return `${cc} ${firstTwo}••• ••${lastThree}`;
}

export function formatSmsBody(params: {
  patient: string;
  level: AlertLevel | 'TEST';
  reason: string;
  confidence: number;
}): string {
  const patient = params.patient.trim() || 'Bed 04';
  const conf = Math.max(0, Math.min(100, Math.round(params.confidence)));
  if (params.level === 'TEST') {
    return `CareCue TEST ALERT · ${patient} · Caregiver SMS connection verified. (Assistive alert, not a diagnosis.)`;
  }
  return `CareCue ${params.level} · ${patient} · ${params.reason} · confidence ${conf}%. Please check on the patient. (Assistive alert, not a diagnosis.)`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const valid = isValidE164(phone);
  const digits = valid ? phone.replace(/[^\d]/g, '') : '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSmsUrl(phone: string, message: string): string {
  const target = isValidE164(phone) ? phone.trim() : '';
  return `sms:${target}?body=${encodeURIComponent(message)}`;
}

export interface AlertApiResponse {
  ok: boolean;
  status: 'sent' | 'failed';
  sid?: string;
  error?: string;
  twilioConfigured?: boolean;
}

async function postAlertOnce(payload: {
  to: string;
  secondTo?: string;
  patient: string;
  level: AlertLevel | 'TEST';
  reason: string;
  confidence: number;
  isTest?: boolean;
}): Promise<AlertApiResponse> {
  try {
    const res = await fetch('/api/alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as AlertApiResponse;
  } catch (err) {
    return {
      ok: false,
      status: 'failed',
      error: err instanceof Error ? err.message : 'Unable to reach CareCue alert server.',
      twilioConfigured: false,
    };
  }
}

/**
 * Sends SMS via Express /api/alert and retries once automatically on transient failure
 * (if Twilio is configured on the server).
 */
export async function sendAlertSms(payload: {
  to: string;
  secondTo?: string;
  patient: string;
  level: AlertLevel | 'TEST';
  reason: string;
  confidence: number;
  isTest?: boolean;
}): Promise<AlertApiResponse> {
  const firstAttempt = await postAlertOnce(payload);
  if (firstAttempt.ok || firstAttempt.twilioConfigured === false || payload.isTest) {
    return firstAttempt;
  }
  // Retry once on failure after brief 600ms delay
  await new Promise((resolve) => setTimeout(resolve, 600));
  return postAlertOnce(payload);
}

export async function rewriteAlertReason(payload: {
  patient: string;
  level: AlertLevel;
  faceScore: number;
  faceState: string;
  movementScore: number;
  movementState: string;
  soundScore: number;
  soundState: string;
  durationSec: number;
  templateReason: string;
}): Promise<{ reason: string; source: 'gemini' | 'template' }> {
  try {
    const res = await fetch('/api/rewrite-reason', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { reason: payload.templateReason, source: 'template' };
    }
    const data = (await res.json()) as { reason?: string; source?: 'gemini' | 'template' };
    return {
      reason: data.reason || payload.templateReason,
      source: data.source === 'gemini' ? 'gemini' : 'template',
    };
  } catch {
    return { reason: payload.templateReason, source: 'template' };
  }
}

export async function fetchBackendHealth(): Promise<{
  ok: boolean;
  twilioConfigured: boolean;
  geminiConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { ok: false, twilioConfigured: false, geminiConfigured: false };
    }
    return (await res.json()) as {
      ok: boolean;
      twilioConfigured: boolean;
      geminiConfigured: boolean;
    };
  } catch {
    return { ok: false, twilioConfigured: false, geminiConfigured: false };
  }
}
