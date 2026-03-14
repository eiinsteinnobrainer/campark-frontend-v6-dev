/**
 * usePushScheduler.ts
 *
 * Manages the browser-side push scheduler.
 * Fires a callback at a given interval, tracks session stats,
 * and appends log entries.
 */

import { useState, useRef, useCallback } from "react";
import type { SessionStats, PushLogEntry } from "../pushConsoleTypes";

interface UsePushSchedulerReturn {
  running: boolean;
  stats: SessionStats;
  logs: PushLogEntry[];
  start: (callback: () => Promise<{ ok: boolean; status: number; latencyMs: number; target: string; detail: string }>, intervalMs: number) => void;
  stop: () => void;
  fireOnce: (callback: () => Promise<{ ok: boolean; status: number; latencyMs: number; target: string; detail: string }>) => Promise<void>;
  clearLogs: () => void;
}

const MAX_LOGS = 100;

export function usePushScheduler(): UsePushSchedulerReturn {
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<PushLogEntry[]>([]);
  const [stats, setStats] = useState<SessionStats>({
    sent: 0,
    errors: 0,
    avgMs: 0,
    rateCurrent: 0,
    rateLimit: 100,
    rateResetIn: 60,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalMsRef = useRef(0);
  const sentRef = useRef(0);

  const appendLog = useCallback((entry: Omit<PushLogEntry, "id" | "ts">) => {
    const newEntry: PushLogEntry = {
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ts: Date.now(),
    };
    setLogs((prev) => [newEntry, ...prev].slice(0, MAX_LOGS));
  }, []);

  const runCallback = useCallback(
    async (callback: UsePushSchedulerReturn["start"] extends (cb: infer C, _: number) => void ? C : never) => {
      try {
        const result = await callback();
        sentRef.current += 1;
        totalMsRef.current += result.latencyMs;
        const avgMs = Math.round(totalMsRef.current / sentRef.current);

        setStats((prev) => ({
          ...prev,
          sent: prev.sent + 1,
          errors: result.ok ? prev.errors : prev.errors + 1,
          avgMs,
          rateCurrent: Math.min(prev.rateCurrent + 1, prev.rateLimit),
        }));

        appendLog({
          ok: result.ok,
          status: result.status,
          latencyMs: result.latencyMs,
          target: result.target,
          detail: result.detail,
        });
      } catch {
        setStats((prev) => ({ ...prev, errors: prev.errors + 1 }));
        appendLog({
          ok: false,
          status: 0,
          latencyMs: 0,
          target: "unknown",
          detail: "Unexpected error during push",
        });
      }
    },
    [appendLog],
  );

  const start = useCallback(
    (callback: Parameters<UsePushSchedulerReturn["start"]>[0], intervalMs: number) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setRunning(true);
      // Fire immediately on start
      runCallback(callback);
      timerRef.current = setInterval(() => runCallback(callback), intervalMs);
    },
    [runCallback],
  );

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  }, []);

  const fireOnce = useCallback(
    async (callback: Parameters<UsePushSchedulerReturn["start"]>[0]) => {
      await runCallback(callback);
    },
    [runCallback],
  );

  const clearLogs = useCallback(() => setLogs([]), []);

  return { running, stats, logs, start, stop, fireOnce, clearLogs };
}
