import { capture as captureEvent, startAnalytics } from './analytics-client.ts';
import { observeErrors } from './analytics-errors.ts';
import {
  createAnalyticsConfig,
  SERVICE,
  serviceForLink,
} from './analytics-privacy.ts';

const DEFAULT_HOST = 'https://eu.i.posthog.com';

const state = { enabled: false, initialized: false };

const capture = (event: string, properties?: Record<string, unknown>) => {
  if (!state.enabled) return;
  try {
    captureEvent(event, properties);
  } catch {
    // Analytics must never interrupt the page or a link's native navigation.
    state.enabled = false;
  }
};

// Primary clicks and middle-click (auxclick button 1) new-tab opens.
export const observeServiceNavigation = (event: MouseEvent) => {
  if (
    !state.enabled ||
    event.defaultPrevented ||
    event.button !== (event.type === 'auxclick' ? 1 : 0) ||
    !(event.target instanceof Element)
  )
    return;
  const anchor = event.target.closest('a[href]');
  if (!(anchor instanceof HTMLAnchorElement)) return;
  const serviceId = serviceForLink(anchor.href);
  if (serviceId) {
    // eslint-disable-next-line camelcase -- Fixed analytics schema field.
    capture('service_navigation_intent', { service_id: serviceId });
  }
};

// A failed extension chunk only loses web vitals, not the SDK.
const loadWebVitals = async () => {
  try {
    await import('posthog-js/dist/web-vitals.js');
  } catch {
    // Web vitals are optional.
  }
};

// Resolves once the SDK has loaded (or analytics is off), so tests can await it.
export const initPostHog = async (): Promise<void> => {
  if (state.initialized) return;
  state.initialized = true;
  const key = import.meta.env.VITE_POSTHOG_KEY?.trim() ?? '';
  if (key === '') return;
  // An unset deployment variable arrives as an empty string.
  const host = import.meta.env.VITE_POSTHOG_HOST?.trim() ?? '';

  state.enabled = true;
  const loaded = startAnalytics(async () => {
    try {
      // The extension is bundled because external scripts are never loaded.
      const [{ posthog }] = await Promise.all([
        import('posthog-js'),
        loadWebVitals(),
      ]);
      posthog.init(
        key,
        createAnalyticsConfig(
          key,
          host === '' ? DEFAULT_HOST : host,
          import.meta.env.VITE_APP_REVISION,
        ),
      );
      return posthog;
    } catch (error) {
      state.enabled = false;
      throw error;
    }
  });
  // Single-document homepage, initialized in main.tsx outside React effects.
  // Hash/section navigation and component remounts are not additional visits.
  // Captured now and queued, so the view keeps its time while the SDK loads.
  capture('homepage_view');
  // The same visit under PostHog's own name, for its web analytics.
  capture('$pageview');
  observeErrors(SERVICE, capture);
  for (const type of ['click', 'auxclick'] as const) {
    document.addEventListener(type, observeServiceNavigation, {
      passive: true,
    });
  }
  await loaded;
};
