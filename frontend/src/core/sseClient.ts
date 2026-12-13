import type { OfficeSnapshot, ReplayResponse } from './types';

export async function fetchOfficeState(convId = 'auto'): Promise<OfficeSnapshot> {
  const res = await fetch(`/api/state?conv=${encodeURIComponent(convId)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching /api/state`);
  }
  return (await res.json()) as OfficeSnapshot;
}

export async function fetchReplayFrames(convId = 'auto'): Promise<ReplayResponse> {
  const res = await fetch(`/api/replay?conv=${encodeURIComponent(convId)}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching /api/replay`);
  }
  return (await res.json()) as ReplayResponse;
}

export function subscribeOfficeEvents(
  convId: string,
  onSnapshot: (snap: OfficeSnapshot) => void,
  onStatusChange?: (connected: boolean) => void,
): () => void {
  const es = new EventSource(`/api/events?conv=${encodeURIComponent(convId)}`);

  es.onopen = () => {
    onStatusChange?.(true);
  };

  es.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data) as OfficeSnapshot;
      onStatusChange?.(true);
      onSnapshot(data);
    } catch {
      // ignore malformed keepalive/event
    }
  };

  es.onerror = () => {
    onStatusChange?.(false);
  };

  return () => {
    es.close();
  };
}
