/* eslint-disable camelcase -- Exercise the actual SDK wire schema. */
import type { CaptureResult, PostHogConfig } from 'posthog-js';

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';

import {
  sanitizeAnalyticsEvent as sanitizeAnalyticsEventImpl,
  serviceForLink,
} from '../src/lib/analytics-privacy.ts';
import { translations } from '../src/lib/i18n.ts';

const ID = '11111111-1111-4111-8111-111111111111';
const REVISION = 'a'.repeat(40);
const HOST = 'homepage.example';
const TOKEN = 'test-public-key';
const PRIVATE = 'PRIVATE_TEST_INPUT';
const COLLATOR = new Intl.Collator('en');
const PRIVATE_URL = `https://homepage.example/?email=${PRIVATE}&utm_source=${PRIVATE}#${PRIVATE}`;
const BASE_PROPERTIES = {
  $geoip_disable: true,
  $lib: 'web',
  $process_person_profile: false,
  analytics_schema_version: 2,
  service: 'homepage',
  token: TOKEN,
};

// This test intentionally feeds malformed runtime data through a typed SDK
// boundary, so keep the single unsafe conversion local to the test helper.
const sanitizeAnalyticsEvent = (
  event: unknown,
  revision?: unknown,
): CaptureResult | null =>
  sanitizeAnalyticsEventImpl(event as CaptureResult | null, TOKEN, revision);

test('rebuilds both payload levels; trusted fields cannot be overridden', () => {
  for (const event of ['homepage_view', 'service_navigation_intent']) {
    const input = {
      $set: { url: PRIVATE_URL },
      $set_once: { url: PRIVATE_URL },
      event,
      extra: PRIVATE,
      properties: {
        $current_url: PRIVATE_URL,
        $device_id: ID,
        $elements: [{ text: PRIVATE }],
        $geoip_disable: false,
        $lib: PRIVATE,
        $lib_version: '1.455.4',
        $referrer: PRIVATE_URL,
        $set: { secret: PRIVATE },
        $set_once: { secret: PRIVATE },
        analytics_schema_version: PRIVATE,
        app_revision: 'b'.repeat(40),
        distinct_id: ID,
        service: PRIVATE,
        service_id: 'learnify',
        token: PRIVATE,
      },
      // eslint-disable-next-line unicorn/prefer-temporal -- SDK timestamp is a Date.
      timestamp: new Date(1_767_225_600_000),
      uuid: ID,
    };
    assert.deepEqual(sanitizeAnalyticsEvent(input, REVISION), {
      event,
      properties: {
        ...BASE_PROPERTIES,
        $device_id: ID,
        $lib_version: '1.455.4',
        app_revision: REVISION,
        distinct_id: ID,
        ...(event === 'service_navigation_intent' && {
          service_id: 'learnify',
        }),
      },
      timestamp: input.timestamp,
      uuid: ID,
    });
    for (const revision of [
      undefined,
      '',
      'INVALID',
      'A'.repeat(40),
      PRIVATE_URL,
    ]) {
      const sanitized = sanitizeAnalyticsEvent(input, revision);
      assert.ok(sanitized);
      assert.equal('app_revision' in sanitized.properties, false);
    }
    assert.equal(input.properties.$current_url, PRIVATE_URL);
    input.timestamp.toJSON = () => PRIVATE;
    assert.equal(
      JSON.stringify(sanitizeAnalyticsEvent(input, REVISION)).includes(PRIVATE),
      false,
    );
  }
});

test('unknown events and malformed service IDs/technical metadata cannot carry data', () => {
  for (const event of [
    '$autocapture',
    '$pageleave',
    '$exception',
    '$snapshot',
    '$identify',
    '$set',
    '$feature_flag_called',
    'unknown',
    'constructor',
  ]) {
    assert.equal(
      sanitizeAnalyticsEvent({ event, properties: {}, uuid: ID }),
      null,
    );
  }
  for (const service_id of [
    undefined,
    PRIVATE_URL,
    { nested: PRIVATE },
    'constructor',
  ]) {
    assert.equal(
      sanitizeAnalyticsEvent({
        event: 'service_navigation_intent',
        properties: { service_id },
        uuid: ID,
      }),
      null,
    );
  }
  for (const uuid of [undefined, PRIVATE_URL, { nested: PRIVATE }]) {
    assert.equal(
      sanitizeAnalyticsEvent({ event: 'homepage_view', properties: {}, uuid }),
      null,
    );
  }
  assert.equal(sanitizeAnalyticsEvent(null), null);
  assert.deepEqual(
    sanitizeAnalyticsEvent({
      event: 'homepage_view',
      properties: {
        $device_id: PRIVATE_URL,
        $lib_version: PRIVATE,
        distinct_id: PRIVATE,
      },
      timestamp: PRIVATE_URL,
      uuid: ID,
    }),
    { event: 'homepage_view', properties: BASE_PROPERTIES, uuid: ID },
  );
});

test('web vitals keep only metric values, host and reduced page URLs', () => {
  const input = {
    event: '$web_vitals',
    properties: {
      $current_url: PRIVATE_URL,
      $device_id: ID,
      $host: HOST,
      $pathname: `/path?email=${PRIVATE}#${PRIVATE}`,
      $referrer: PRIVATE_URL,
      $session_id: ID,
      $web_vitals_CLS_event: { target: PRIVATE },
      $web_vitals_CLS_value: 0,
      $web_vitals_FCP_value: NaN,
      $web_vitals_INP_value: -1,
      $web_vitals_LCP_event: { target: PRIVATE, url: PRIVATE_URL },
      $web_vitals_LCP_value: 1_234.5,
      $web_vitals_TTFB_value: 5,
      distinct_id: ID,
    },
    uuid: ID,
  };
  const sanitized = sanitizeAnalyticsEvent(input, REVISION);
  assert.deepEqual(sanitized, {
    event: '$web_vitals',
    properties: {
      ...BASE_PROPERTIES,
      $current_url: 'https://homepage.example/',
      $device_id: ID,
      $host: HOST,
      $pathname: '/:other',
      $session_id: ID,
      $web_vitals_CLS_value: 0,
      $web_vitals_LCP_value: 1_234.5,
      app_revision: REVISION,
      distinct_id: ID,
    },
    uuid: ID,
  });
  assert.equal(JSON.stringify(sanitized).includes(PRIVATE), false);
});

test('pageviews keep the reduced URL and only a referrer category', () => {
  assert.deepEqual(
    sanitizeAnalyticsEvent({
      event: '$pageview',
      properties: {
        $browser: 'Firefox',
        $current_url: PRIVATE_URL,
        $device_type: 'Mobile',
        $host: HOST,
        $os: 'x'.repeat(65),
        $pathname: '/',
        $referrer: PRIVATE_URL,
        referrer_kind: PRIVATE,
      },
      uuid: ID,
    })?.properties,
    {
      ...BASE_PROPERTIES,
      $browser: 'Firefox',
      $current_url: 'https://homepage.example/',
      $device_type: 'Mobile',
      $host: HOST,
      $pathname: '/',
      referrer_kind: 'direct',
    },
  );
});

test('pageviews of an unknown path do not send it', () => {
  const { properties } =
    sanitizeAnalyticsEvent({
      event: '$pageview',
      properties: {
        $current_url: `https://homepage.example/${PRIVATE}`,
        $pathname: `/${PRIVATE}`,
      },
      uuid: ID,
    }) ?? {};
  assert.equal(properties?.['$current_url'], 'https://homepage.example/:other');
  assert.equal(properties['$pathname'], '/:other');
});

test('web vitals without a valid metric or with unsafe URLs are reduced or dropped', () => {
  const vitals = (properties: Record<string, unknown>) =>
    sanitizeAnalyticsEvent({ event: '$web_vitals', properties, uuid: ID });
  assert.equal(vitals({ $current_url: PRIVATE_URL }), null);
  assert.equal(vitals({ $web_vitals_LCP_value: '5' }), null);
  assert.equal(vitals({ $web_vitals_LCP_value: Infinity }), null);
  const sanitized = vitals({
    // eslint-disable-next-line no-script-url -- Verify rejection of a non-HTTP page URL.
    $current_url: 'javascript:alert(1)',
    $host: `evil.example/${PRIVATE}`,
    $pathname: PRIVATE,
    $web_vitals_FCP_value: 10,
  });
  assert.deepEqual(sanitized?.properties, {
    ...BASE_PROPERTIES,
    $web_vitals_FCP_value: 10,
  });
  // Other events never carry the page fields.
  const view = sanitizeAnalyticsEvent({
    event: 'homepage_view',
    properties: { $current_url: PRIVATE_URL, $host: HOST },
    uuid: ID,
  });
  assert.deepEqual(view?.properties, BASE_PROPERTIES);
});

test('web vitals extension registers when imported and the config enables only values', async () => {
  const extensions = globalThis as {
    __PosthogExtensions__?: { postHogWebVitalsCallbacks?: unknown };
  };
  // The bundle registers on `window`, which Node lacks; give it a stand-in.
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: globalThis,
  });
  try {
    await import('posthog-js/dist/web-vitals.js');
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
  const callbacks = extensions.__PosthogExtensions__?.postHogWebVitalsCallbacks;
  assert.equal(typeof callbacks, 'object');
  assert.notEqual(callbacks, null);
  for (const name of ['onCLS', 'onFCP', 'onINP', 'onLCP']) {
    assert.equal(
      typeof (callbacks as Record<string, unknown>)[name],
      'function',
    );
  }
  Reflect.deleteProperty(extensions, '__PosthogExtensions__');
});

test('public registry links map to fixed IDs, never destinations or DOM labels', () => {
  for (const language of Object.values(translations)) {
    assert.deepEqual(
      language.platforms.items.map(({ url }) => serviceForLink(url)),
      [
        'courses-listing',
        'theses-listing',
        'recordings',
        'schedules',
        'dali-e-ispitna',
        'payment-orders',
        'learnify',
        'shell',
        'chat',
      ],
    );
  }
  assert.equal(
    serviceForLink(`https://learnify.mk/?q=${PRIVATE}#${PRIVATE}`),
    'learnify',
  );
  for (const url of [
    // eslint-disable-next-line no-script-url -- Verify rejection of a non-HTTP destination.
    'javascript:alert(1)',
    'https://learnify.mk.evil.example/',
    'https://learnify.mk/private',
    'https://private@learnify.mk/',
    '#platforms',
    PRIVATE_URL,
  ]) {
    assert.equal(serviceForLink(url), undefined);
  }
});

test(
  'real SDK compressed transport: startup once, approved navigation, remote defenses and opt-out',
  { timeout: 10_000 },
  // eslint-disable-next-line max-lines-per-function -- One isolated SDK lifecycle through the actual transport.
  async (t) => {
    const START = 1_767_225_600_000;
    t.mock.timers.enable({
      apis: ['setTimeout', 'setInterval', 'Date'],
      now: START,
    });
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: new URL(PRIVATE_URL),
    });
    t.after(() => Reflect.deleteProperty(globalThis, 'location'));
    const requests: Array<{ body: unknown; url: string }> = [];
    const { promise: sent, resolve: complete } =
      Promise.withResolvers<undefined>();
    t.mock.method(
      globalThis,
      'fetch',
      (url: RequestInfo | URL, options?: RequestInit) => {
        let requestUrl: string;
        if (typeof url === 'string') requestUrl = url;
        else if (url instanceof URL) requestUrl = url.href;
        else requestUrl = url.url;
        requests.push({ body: options?.body, url: requestUrl });
        if (requests.length === 5) complete(undefined);
        return Promise.resolve(new Response('{}', { status: 200 }));
      },
    );
    const { posthog: sdk } = await import('posthog-js');
    t.after(async () => {
      await sdk.shutdown();
    });
    const enriched: CaptureResult[] = [];
    const initialize = sdk.init.bind(sdk);
    t.mock.method(sdk, 'init', (key: string, config: Partial<PostHogConfig>) =>
      initialize(key, {
        ...config,
        before_send: (event) => {
          enriched.push(event);
          const beforeSend = config.before_send;
          const callbacks =
            typeof beforeSend === 'function'
              ? [beforeSend]
              : (beforeSend ?? []);
          let sanitized: CaptureResult | null = event;
          for (const callback of callbacks) {
            sanitized &&= callback(sanitized);
          }
          return sanitized;
        },
        request_batching: false,
      }),
    );
    const hooks = registerHooks({
      load(url, context, nextLoad) {
        const result = nextLoad(url, context);
        if (!url.endsWith('/src/lib/posthog.ts')) return result;
        const source = result.source;
        let sourceText = '';
        if (typeof source === 'string') sourceText = source;
        else if (source) sourceText = new TextDecoder().decode(source);
        return {
          ...result,
          source: sourceText.replaceAll('import.meta.env', () =>
            JSON.stringify({
              VITE_APP_REVISION: REVISION,
              VITE_POSTHOG_HOST: 'https://ingest.example',
              VITE_POSTHOG_KEY: TOKEN,
            }),
          ),
        };
      },
    });
    t.after(() => {
      hooks.deregister();
    });
    // The SDK captured its minimal non-browser environment above. Only the app's
    // passive listener needs a DOM-shaped fixture; no browser/network dependency.
    const listeners: Array<
      [string, EventListenerOrEventListenerObject, AddEventListenerOptions]
    > = [];
    class Anchor {
      href: string;

      constructor(href: string) {
        this.href = href;
      }

      closest(): this {
        return this;
      }
    }
    const globals = {
      document: {
        addEventListener: (
          type: string,
          listener: EventListenerOrEventListenerObject,
          options?: AddEventListenerOptions | boolean,
        ) => {
          listeners.push([
            type,
            listener,
            typeof options === 'boolean'
              ? { capture: options }
              : (options ?? {}),
          ]);
        },
        // SDK session-property enrichment parses URLs through an anchor, even
        // with referrer/campaign persistence disabled. Keep the real parser and
        // private inputs: the wire assertions must still prove sanitization.
        createElement: (tag: string) => {
          assert.equal(tag, 'a');
          return new URL(PRIVATE_URL);
        },
        referrer: PRIVATE_URL,
      },
      Element: Anchor,
      HTMLAnchorElement: Anchor,
    };
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, { configurable: true, value });
      t.after(() => Reflect.deleteProperty(globalThis, key));
    }
    const { initPostHog, observeServiceNavigation } =
      await import('../src/lib/posthog.ts');
    const loaded = initPostHog();
    void initPostHog();
    assert.deepEqual(listeners, [
      ['click', observeServiceNavigation, { passive: true }],
      ['auxclick', observeServiceNavigation, { passive: true }],
    ]);
    // The view is queued until the SDK loads after the first render settles.
    assert.equal(enriched.length, 0);
    t.mock.timers.tick(5_000);
    await loaded;
    assert.equal(
      enriched.filter(({ event }) => event === 'homepage_view').length,
      1,
    );
    assert.equal(sdk.config.persistence, 'memory');
    assert.equal(sdk.config.respect_dnt, true);
    for (const field of [
      'autocapture',
      'capture_exceptions',
      'capture_pageview',
      'capture_pageleave',
      'capture_heatmaps',
      'save_campaign_params',
      'save_referrer',
    ]) {
      assert.equal(sdk.config[field as keyof typeof sdk.config], false);
    }
    assert.deepEqual(sdk.config.capture_performance, {
      network_timing: false,
      web_vitals: true,
      web_vitals_attribution: false,
    });
    assert.equal(sdk.config.advanced_disable_flags, true);
    assert.equal(sdk.config.disable_external_dependency_loading, true);
    const sessionRecording = sdk.sessionRecording as
      | undefined
      | {
          onRemoteConfig: (remoteConfig: {
            config: { sessionRecording: { enabled: boolean } };
            ok: boolean;
          }) => void;
          started: boolean;
        };
    assert.ok(sessionRecording);
    sessionRecording.onRemoteConfig({
      config: { sessionRecording: { enabled: true } },
      ok: true,
    });
    assert.equal(sdk.config.disable_session_recording, true);
    assert.equal(sessionRecording.started, false);
    sdk.register({
      $initial_referrer: PRIVATE_URL,
      $referrer: PRIVATE_URL,
      text: PRIVATE,
      utm_source: PRIVATE,
    });
    for (const event of [
      '$autocapture',
      '$pageleave',
      '$snapshot',
      '$identify',
      'unknown',
    ]) {
      assert.equal(sdk.capture(event, { secret: PRIVATE }), undefined);
    }
    sdk.captureException(new Error(PRIVATE));
    sdk.captureLog({ body: PRIVATE, level: 'error' });
    sdk.logs.flushLogs();
    sdk.metrics.count(PRIVATE);
    await sdk.metrics.flush();
    type ClickFixture = {
      button: number;
      defaultPrevented: boolean;
      target: Anchor;
      type: string;
    };
    const observe = (event: ClickFixture) => {
      observeServiceNavigation(event as unknown as MouseEvent);
    };
    const click: ClickFixture = {
      button: 0,
      defaultPrevented: false,
      target: new Anchor(`https://learnify.mk/?q=${PRIVATE}#${PRIVATE}`),
      type: 'click',
    };
    observe(click);
    assert.equal(click.defaultPrevented, false);
    assert.equal(
      click.target.href,
      `https://learnify.mk/?q=${PRIVATE}#${PRIVATE}`,
    );
    observe({ ...click, target: new Anchor(PRIVATE_URL) });
    observe({ ...click, defaultPrevented: true });
    observe({ ...click, button: 2 });
    observe({ ...click, button: 1 });
    // Middle-click opens in a new tab: counted from auxclick, button 1 only.
    observe({ ...click, button: 2, type: 'auxclick' });
    observe({
      ...click,
      button: 1,
      target: new Anchor('https://recordings.finki-hub.com/'),
      type: 'auxclick',
    });
    location.hash = PRIVATE;
    await initPostHog();
    sdk.capture(
      'service_navigation_intent',
      {
        $set: { secret: PRIVATE_URL },
        analytics_schema_version: 'spoof',
        app_revision: 'spoof',
        service_id: 'recordings',
      },
      { $set: { secret: PRIVATE_URL }, $set_once: { secret: PRIVATE_URL } },
    );
    const lastEnriched = enriched.at(-1);
    assert.ok(lastEnriched);
    assert.equal(
      (lastEnriched.properties['$current_url'] as string).includes(PRIVATE),
      true,
    );
    assert.equal(lastEnriched.$set?.['secret'], PRIVATE_URL);
    await sent;
    assert.equal(requests.length, 5);
    assert.ok(requests.every(({ body }) => typeof body !== 'string'));
    const payloads: Array<{
      event: string;
      properties: Record<string, unknown>;
      timestamp?: string;
      uuid: string;
    }> = requests.map(({ body, url }) => {
      assert.equal(url.startsWith('https://ingest.example/e/'), true);
      const text =
        typeof body === 'string'
          ? body
          : gunzipSync(body as Uint8Array).toString();
      assert.equal(text.includes(PRIVATE), false);
      const parsed: unknown = JSON.parse(text);
      assert.ok(
        typeof parsed === 'object' &&
          parsed !== null &&
          'api_key' in parsed &&
          'batch' in parsed &&
          Array.isArray(parsed.batch),
      );
      const payload = parsed as {
        api_key: string;
        batch: Array<{
          event: string;
          properties: Record<string, unknown>;
          timestamp?: string;
          uuid: string;
        }>;
      };
      assert.equal(payload.api_key, TOKEN);
      assert.equal(payload.batch.length, 1);
      const event = payload.batch[0];
      assert.ok(event);
      assert.deepEqual(
        Object.keys(event).sort((a, b) => COLLATOR.compare(a, b)),
        ['event', 'properties', 'timestamp', 'uuid'],
      );
      const allowed = new Set([
        ...Object.keys(BASE_PROPERTIES),
        '$browser',
        '$current_url',
        '$device_id',
        '$device_type',
        '$host',
        '$lib_version',
        '$os',
        '$pathname',
        '$session_id',
        '$window_id',
        'app_revision',
        'distinct_id',
        'referrer_kind',
        'service_id',
      ]);
      assert.equal(
        Object.keys(event.properties).every((key) => allowed.has(key)),
        true,
      );
      assert.equal(event.properties['app_revision'], REVISION);
      assert.equal(event.properties['analytics_schema_version'], 2);
      assert.equal(event.properties['$process_person_profile'], false);
      assert.equal(event.properties['$geoip_disable'], true);
      assert.equal(event.properties['$lib'], 'web');
      assert.equal(event.properties['$lib_version'], sdk.version);
      return event;
    });
    // Capture order is synchronous; independent gzip work may reorder delivery.
    const approvedCaptures = enriched.filter(
      ({ event }) =>
        event === 'homepage_view' ||
        event === '$pageview' ||
        event === 'service_navigation_intent',
    );
    const expectedCaptures = [
      ['homepage_view', null],
      ['$pageview', null],
      ['service_navigation_intent', 'learnify'],
      ['service_navigation_intent', 'recordings'],
      ['service_navigation_intent', 'recordings'],
    ];
    assert.deepEqual(
      approvedCaptures.map(({ event, properties }) => {
        const serviceId: unknown = properties['service_id'];
        return [event, serviceId ?? null];
      }),
      expectedCaptures,
    );
    assert.equal(new Set(approvedCaptures.map(({ uuid }) => uuid)).size, 5);
    const payloadsByUuid = new Map(
      payloads.map((payload) => [payload.uuid, payload]),
    );
    assert.equal(payloadsByUuid.size, 5);
    assert.deepEqual(
      approvedCaptures.map(({ uuid }) => {
        const payload = payloadsByUuid.get(uuid);
        assert.ok(payload);
        return [payload.event, payload.properties['service_id'] ?? null];
      }),
      expectedCaptures,
    );
    // The queued view keeps its capture time, not the SDK load time.
    const [view] = approvedCaptures;
    assert.ok(view);
    assert.equal(
      payloadsByUuid.get(view.uuid)?.timestamp,
      // eslint-disable-next-line unicorn/prefer-temporal -- Compare with the SDK's Date timestamp.
      new Date(START).toISOString(),
    );
    sdk.opt_out_capturing();
    observe(click);
    assert.equal(requests.length, 5);
    assert.equal(click.defaultPrevented, false);
    t.mock.method(sdk, 'capture', () => {
      throw new Error('SDK unavailable');
    });
    assert.doesNotThrow(() => {
      observe(click);
    });
    assert.doesNotThrow(() => {
      observe(click);
    });
  },
);
