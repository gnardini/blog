import { randomUUID } from 'node:crypto';

interface ErrorReport {
  subject: string;
  detail: string;
}

/** Sends a server-side incident report. Pass only detail that is safe to share. */
export async function reportError({ subject, detail }: ErrorReport): Promise<void> {
  const url = process.env.UTILITIES_EVENTS_URL;
  const token = process.env.UTILITIES_EVENT_TOKEN;
  if (!url || !token) return;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ subject, detail: detail.slice(0, 500), ok: false, eventId: randomUUID() }),
      redirect: 'error',
      signal: AbortSignal.timeout(1000),
    });
    await response.body?.cancel();
    if (!response.ok) console.warn('Utilities rejected the error report:', response.status);
  } catch {
    console.warn('Could not send the error report to Utilities');
  }
}
