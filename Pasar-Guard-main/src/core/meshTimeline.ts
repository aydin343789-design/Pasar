/**
 * Joins the native radio timeline with app-level delivery times for the exported log.
 * Holds no names, mailbox tags, addresses or message text.
 */
import { nativeBridge } from './native';

export interface TimelineEntry {
  t: number;
  event: string;
  medium: string;
  [key: string]: string | number | boolean;
}

const KEY = 'pasargad_delivery_timeline_v1';
const MAX = 500;

function readDeliveries(): TimelineEntry[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as TimelineEntry[]; } catch { return []; }
}

/** Time from writing a message until the recipient's signed receipt came back. */
export function recordDelivery(sentAt: number, medium: string) {
  const now = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify([...readDeliveries(), { t: now, event: 'delivery_confirmed', medium, durationMs: Math.max(0, now - sentAt) }].slice(-MAX)));
  } catch { /* diagnostics are optional */ }
}

export async function clearMeshTimeline() {
  try { localStorage.removeItem(KEY); } catch { /* restricted storage */ }
  await nativeBridge()?.clearNativeMeshLog?.().catch(() => {});
}

export async function readMeshTimeline() {
  const native = await nativeBridge()?.getNativeMeshLog?.().catch(() => undefined);
  const radio: TimelineEntry[] = [];
  for (const line of native?.lines || []) {
    try { radio.push(JSON.parse(line) as TimelineEntry); } catch { /* a half-written line */ }
  }
  const entries = [...radio, ...readDeliveries()]
    .sort((a, b) => a.t - b.t)
    .map((entry) => ({ time: new Date(entry.t).toISOString(), ...entry }));
  return { device: native?.device || 'web', entries };
}
