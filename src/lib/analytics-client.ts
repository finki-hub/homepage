import type { PostHog } from 'posthog-js';

type AnalyticsClient = Pick<PostHog, 'capture'>;
type AnalyticsProperties = Record<string, unknown>;
type QueuedEvent = {
  event: string;
  properties?: AnalyticsProperties;
  timestamp: Date;
};
type Schedule = (run: () => void) => void;

// Events captured before the SDK finishes loading wait here. The cap bounds
// memory if loading stalls; the startup window only produces a few events.
const MAX_QUEUED_EVENTS = 50;

const state: {
  client: AnalyticsClient | undefined;
  pending: boolean;
  queue: QueuedEvent[];
} = { client: undefined, pending: false, queue: [] };

// Start loading right away: the import is already off the render path, and
// waiting longer would lose clicks that navigate away before the SDK is ready.
const scheduleNow: Schedule = (run) => {
  run();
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
  // One failing event must not drop the rest of the queue.
  for (const { event, properties, timestamp } of state.queue.splice(0)) {
    try {
      client.capture(event, properties, { timestamp });
    } catch {
      // Dropped, like a failing capture after loading.
    }
  }
};

const discard = (): void => {
  state.pending = false;
  state.queue.length = 0;
};

export const startAnalytics = async (
  load: () => Promise<AnalyticsClient>,
  schedule: Schedule = scheduleNow,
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

  flush(client);
};
