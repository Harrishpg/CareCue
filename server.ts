import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const E164_REGEX = /^\+[1-9]\d{6,14}$/;

const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function isTwilioConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim()
  );
}

function buildSmsText(params: {
  patient: string;
  level: string;
  reason: string;
  confidence: number;
  isTest?: boolean;
}): string {
  const safePatient = params.patient.trim() || 'Bed 04';
  const safeReason = params.reason.trim() || 'elevated cues observed';
  const conf = Math.max(0, Math.min(100, Math.round(params.confidence)));
  if (params.isTest) {
    return `CareCue TEST ALERT · ${safePatient} · Caregiver SMS connection verified. (Assistive alert, not a diagnosis.)`;
  }
  return `CareCue ${params.level} · ${safePatient} · ${safeReason} · confidence ${conf}%. Please check on the patient. (Assistive alert, not a diagnosis.)`;
}

async function sendTwilioSms(to: string, body: string): Promise<{ ok: boolean; sid?: string; error?: string }> {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim() || '';
  const token = process.env.TWILIO_AUTH_TOKEN?.trim() || '';
  const from = process.env.TWILIO_FROM_NUMBER?.trim() || '';

  if (!sid || !token || !from) {
    return {
      ok: false,
      error: 'Twilio environment variables (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) are not configured.',
    };
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;
  const authHeader = Buffer.from(`${sid}:${token}`).toString('base64');
  const formBody = new URLSearchParams({
    To: to,
    From: from,
    Body: body,
  });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody.toString(),
    });

    const data = (await response.json()) as { sid?: string; message?: string };
    if (!response.ok) {
      return {
        ok: false,
        error: data.message || `Twilio returned HTTP ${response.status}`,
      };
    }
    return { ok: true, sid: data.sid };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error reaching Twilio API',
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      twilioConfigured: isTwilioConfigured(),
      geminiConfigured: Boolean(ai),
    });
  });

  app.post('/api/alert', async (req, res) => {
    const body = req.body as {
      to?: unknown;
      secondTo?: unknown;
      patient?: unknown;
      level?: unknown;
      reason?: unknown;
      confidence?: unknown;
      isTest?: unknown;
    };

    const to = typeof body.to === 'string' ? body.to.trim() : '';
    const secondTo = typeof body.secondTo === 'string' ? body.secondTo.trim() : '';
    const patient = typeof body.patient === 'string' ? body.patient.slice(0, 60) : 'Bed 04';
    const level = typeof body.level === 'string' ? body.level.slice(0, 20) : 'EMERGENCY';
    const reason = typeof body.reason === 'string' ? body.reason.slice(0, 220) : 'elevated cues observed';
    const confidence = typeof body.confidence === 'number' && Number.isFinite(body.confidence) ? body.confidence : 80;
    const isTest = Boolean(body.isTest);

    if (!E164_REGEX.test(to)) {
      res.status(400).json({
        ok: false,
        status: 'failed',
        error: 'Primary caregiver phone number must be in valid E.164 format (e.g. +919876543210).',
        twilioConfigured: isTwilioConfigured(),
      });
      return;
    }

    if (secondTo && !E164_REGEX.test(secondTo)) {
      res.status(400).json({
        ok: false,
        status: 'failed',
        error: 'Secondary caregiver phone number must be in valid E.164 format.',
        twilioConfigured: isTwilioConfigured(),
      });
      return;
    }

    if (!isTwilioConfigured()) {
      res.status(503).json({
        ok: false,
        status: 'failed',
        error: 'Twilio SMS is not configured on the server. Use the WhatsApp or SMS fallback buttons.',
        twilioConfigured: false,
      });
      return;
    }

    const smsText = buildSmsText({ patient, level, reason, confidence, isTest });
    const primaryResult = await sendTwilioSms(to, smsText);

    let secondaryResult: { ok: boolean; sid?: string; error?: string } | null = null;
    if (secondTo) {
      secondaryResult = await sendTwilioSms(secondTo, smsText);
    }

    if (!primaryResult.ok) {
      res.status(502).json({
        ok: false,
        status: 'failed',
        error: primaryResult.error || 'Failed to send SMS via Twilio.',
        twilioConfigured: true,
      });
      return;
    }

    res.json({
      ok: true,
      status: 'sent',
      sid: primaryResult.sid,
      secondarySent: secondaryResult ? secondaryResult.ok : undefined,
      twilioConfigured: true,
    });
  });

  app.post('/api/rewrite-reason', async (req, res) => {
    const body = req.body as {
      patient?: unknown;
      level?: unknown;
      faceScore?: unknown;
      faceState?: unknown;
      movementScore?: unknown;
      movementState?: unknown;
      soundScore?: unknown;
      soundState?: unknown;
      durationSec?: unknown;
      templateReason?: unknown;
    };

    const templateReason =
      typeof body.templateReason === 'string' && body.templateReason.trim()
        ? body.templateReason.trim()
        : 'Signals suggest possible discomfort. Please check on the patient.';

    if (!ai) {
      res.json({ reason: templateReason, source: 'template' });
      return;
    }

    const numericSummary = {
      level: typeof body.level === 'string' ? body.level : 'MILD',
      faceScore: Number(body.faceScore) || 0,
      faceState: typeof body.faceState === 'string' ? body.faceState : 'normal',
      movementScore: Number(body.movementScore) || 0,
      movementState: typeof body.movementState === 'string' ? body.movementState : 'still',
      soundScore: Number(body.soundScore) || 0,
      soundState: typeof body.soundState === 'string' ? body.soundState : 'quiet',
      durationSec: Math.max(1, Math.round(Number(body.durationSec) || 3)),
    };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Rewrite these assistive bedside sensor observations into ONE short, calm, plain-language sentence ending with "Please check on the patient.": ${JSON.stringify(
          numericSummary
        )}`,
        config: {
          systemInstruction:
            'You are an assistive bedside caregiver alert formatter. Write exactly ONE short, plain, calm sentence summarizing observable signals (e.g. "Brow tension and restless movement for 14 s while sound remains quiet. Please check on the patient."). NEVER diagnose, NEVER claim the patient has pain, NEVER invent numbers or symptoms not present in the JSON.',
        },
      });

      const text = response.text?.trim();
      if (text && !/diagnos|has pain|in pain/i.test(text)) {
        res.json({ reason: text, source: 'gemini' });
        return;
      }
      res.json({ reason: templateReason, source: 'template' });
    } catch {
      res.json({ reason: templateReason, source: 'template' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareCue server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
