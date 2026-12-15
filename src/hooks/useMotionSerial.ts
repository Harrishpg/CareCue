import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MotionChartPoint,
  MotionSerialReading,
  MovementStateLabel,
  WebSerialNavigator,
  WebSerialPort,
} from '../types/carecue';

const SERIAL_BAUD_RATE = 115200;
const MOTION_WINDOW_MS = 15000;

function computeMovementScore(state: MovementStateLabel, motion: number): number {
  const clamped = Math.max(0, motion);
  if (state === 'jerky') {
    return Math.min(100, Math.max(72, Math.round(70 + clamped * 90)));
  }
  if (state === 'restless') {
    return Math.min(82, Math.max(44, Math.round(42 + clamped * 95)));
  }
  return Math.min(28, Math.round(clamped * 220));
}

function isValidMovementState(val: unknown): val is MovementStateLabel {
  return val === 'still' || val === 'restless' || val === 'jerky';
}

export function useMotionSerial() {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>(
    'disconnected'
  );
  const [error, setError] = useState<string | null>(null);
  const [latestReading, setLatestReading] = useState<MotionSerialReading | null>(null);
  const [motionHistory15s, setMotionHistory15s] = useState<MotionChartPoint[]>([]);
  const [receivingData, setReceivingData] = useState(false);
  const [wiringWarning, setWiringWarning] = useState(false);

  const portRef = useRef<WebSerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const keepReadingRef = useRef(false);
  const connectedAtRef = useRef<number>(0);
  const lastPacketAtRef = useRef<number>(0);

  const isWebSerialSupported =
    typeof navigator !== 'undefined' && 'serial' in navigator;

  // Watchdog to detect silent port / wiring issue ("No data yet, check wiring (A4 to SDA, A5 to SCL)")
  useEffect(() => {
    if (status !== 'connected') {
      setReceivingData(false);
      setWiringWarning(false);
      return;
    }

    const timer = window.setInterval(() => {
      const now = Date.now();
      const hasRecentPacket =
        lastPacketAtRef.current > 0 && now - lastPacketAtRef.current <= 3000;
      setReceivingData(hasRecentPacket);

      if (
        lastPacketAtRef.current === 0 &&
        connectedAtRef.current > 0 &&
        now - connectedAtRef.current >= 3000
      ) {
        setWiringWarning(true);
      } else if (hasRecentPacket) {
        setWiringWarning(false);
      }
    }, 500);

    return () => window.clearInterval(timer);
  }, [status]);

  const disconnect = useCallback(async () => {
    keepReadingRef.current = false;
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current.releaseLock();
        readerRef.current = null;
      }
    } catch {
      // Ignore cancel errors
    }
    try {
      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }
    } catch {
      // Ignore close errors
    }
    setStatus('disconnected');
    setReceivingData(false);
    setWiringWarning(false);
  }, []);

  const connect = useCallback(async () => {
    const nav = navigator as WebSerialNavigator;
    if (!nav.serial) {
      setStatus('error');
      setError('Use Chrome or Edge');
      return;
    }

    setError(null);
    setWiringWarning(false);
    setStatus('connecting');

    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: SERIAL_BAUD_RATE });
      portRef.current = port;
      keepReadingRef.current = true;
      connectedAtRef.current = Date.now();
      lastPacketAtRef.current = 0;
      setStatus('connected');

      const decoder = new TextDecoder();
      let buffer = '';

      while (port.readable && keepReadingRef.current) {
        const reader = port.readable.getReader();
        readerRef.current = reader;
        try {
          while (keepReadingRef.current) {
            const { value, done } = await reader.read();
            if (done) break;
            if (!value) continue;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const raw of lines) {
              const line = raw.trim();
              if (!line) continue;
              try {
                const parsed = JSON.parse(line) as { state?: unknown; motion?: unknown };
                if (
                  isValidMovementState(parsed.state) &&
                  typeof parsed.motion === 'number' &&
                  Number.isFinite(parsed.motion)
                ) {
                  const motionValue = parsed.motion;
                  const now = Date.now();
                  lastPacketAtRef.current = now;
                  setReceivingData(true);
                  setWiringWarning(false);

                  const reading: MotionSerialReading = {
                    state: parsed.state,
                    motion: motionValue,
                    score: computeMovementScore(parsed.state, motionValue),
                    timestamp: now,
                    rawLine: line,
                  };
                  setLatestReading(reading);

                  const timeLabel = new Date(now).toLocaleTimeString([], {
                    hour12: false,
                    minute: '2-digit',
                    second: '2-digit',
                  });
                  setMotionHistory15s((prev) =>
                    prev
                      .filter((p) => now - p.timestamp <= MOTION_WINDOW_MS)
                      .concat({
                        timeLabel,
                        timestamp: now,
                        motion: Number(motionValue.toFixed(4)),
                      })
                  );
                }
              } catch {
                // Ignore partial/malformed JSON lines cleanly
              }
            }
          }
        } finally {
          reader.releaseLock();
          readerRef.current = null;
        }
      }
    } catch (err) {
      let friendly = 'Could not connect to Arduino MPU6050.';
      if (err instanceof Error) {
        if (err.name === 'NotFoundError') {
          friendly = 'No USB port selected. Choose your Arduino Uno to connect.';
        } else if (
          err.name === 'InvalidStateError' ||
          err.name === 'NetworkError' ||
          /busy|open|in use|failed to open/i.test(err.message)
        ) {
          friendly = 'Close the Arduino Serial Monitor';
        } else if (/permissions policy|disallowed/i.test(err.message)) {
          friendly =
            'Web Serial is blocked inside this preview frame. Run CareCue locally on http://localhost:3000 via "npm run dev".';
        } else {
          friendly = err.message;
        }
      }
      await disconnect();
      setStatus('error');
      setError(friendly);
    }
  }, [disconnect]);

  useEffect(() => {
    return () => {
      keepReadingRef.current = false;
      readerRef.current?.cancel().catch(() => {});
      portRef.current?.close().catch(() => {});
    };
  }, []);

  return {
    status,
    error,
    isWebSerialSupported,
    latestReading,
    motionHistory15s,
    receivingData,
    wiringWarning,
    movementScore: latestReading?.score ?? 0,
    movementState: latestReading?.state ?? 'still',
    movementRawValue: latestReading?.motion ?? 0,
    lastRawLine: latestReading?.rawLine ?? null,
    connect,
    disconnect,
  };
}
