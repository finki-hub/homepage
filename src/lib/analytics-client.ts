import type { PostHog } from 'posthog-js';

type AnalyticsClient = Pick<PostHog, 'capture'>;
type AnalyticsProperties = Record<string, string>;
type QueuedEvent = {
  event: string;
  properties?: AnalyticsProperties;
  timestamp: Date;
};
type Schedule = (run: () => void) => void;

// Events captured before the SDK finishes loading wait here. The cap bounds
// memory if loading stalls; the startup window only produces a few events.
const MAX_QUEUED_EVENTS = 50;
const IDLE_TIMEOUT_MS = 2_000;

const state: {
  client: AnalyticsClient | undefined;
  pending: boolean;
  queue: QueuedEvent[];
} = { client: undefined, pending: false, queue: [] };

// Load after the first render settles, so the SDK never delays the page.
const scheduleIdle: Schedule = (run) => {
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
    return;
  }

  setTimeout(run, 1);
};

// Queues events until the SDK is ready. Without a started client (analytics
// disabled, or loading failed) events are dropped, like the uninitialized SDK.
export const capture = (
  event: string,
  properties?: AnalyticsProperties,
): void => {
  if (state.client) {
    state.client.capture(event, properties);
    return;
  }

  if (!state.pending) return;

  // Keep the newest events: later clicks matter more than the first view.
  if (state.queue.length >= MAX_QUEUED_EVENTS) state.queue.shift();
  // eslint-disable-next-line unicorn/prefer-temporal -- PostHog requires a Date timestamp.
  state.queue.push({ event, properties, timestamp: new Date() });
};

const flush = (client: AnalyticsClient): void => {
  state.client = client;
  state.pending = false;
  // Keep each event's capture time, not the time the SDK finished loading.
  for (const { event, properties, timestamp } of state.queue.splice(0)) {
    client.capture(event, properties, { timestamp });
  }
};

const discard = (): void => {
  state.pending = false;
  state.queue.length = 0;
};

export const startAnalytics = async (
  load: () => Promise<AnalyticsClient>,
  schedule: Schedule = scheduleIdle,
): Promise<void> => {
  if (state.pending || state.client) return;
  state.pending = true;

  await new Promise<void>((resolve) => {
    schedule(resolve);
  });

  let client: AnalyticsClient;
  try {
    client = await load();
  } catch {
    discard();
    return;
  }

  // A throwing SDK capture stops the queue instead of breaking the page.
  try {
    flush(client);
  } catch {
    discard();
  }
};
