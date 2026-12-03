import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAnalyticsConfig } from '../src/lib/analytics-privacy.ts';

const TOKEN = 'test-public-key';
const isPersisted = (key: string) => key.startsWith('ph_');

test(
  'real SDK keeps identifiers in memory: no cookies or storage, and honours DNT',
  { timeout: 10_000 },
  async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
    // The SDK reads browser globals once at import, so install recorders first.
    const cookies: string[] = [];
    const stored: string[] = [];
    const storage = {
      clear: () => {},
      getItem: () => null,
      key: () => null,
      length: 0,
      removeItem: () => {},
      setItem: (key: string) => {
        stored.push(key);
      },
    };
    const location = new URL('https://finki-hub.com/');
    const navigator: { doNotTrack?: string; language: string } = {
      language: 'en',
    };
    const document = {
      addEventListener: () => {},
      get cookie() {
        return cookies.join('; ');
      },
      set cookie(value: string) {
        cookies.push(value);
      },
      createElement: () => new URL(location.href),
      location,
      readyState: 'complete',
      referrer: '',
      removeEventListener: () => {},
      visibilityState: 'visible',
    };
    const screen = { height: 1, width: 1 };
    const window = {
      addEventListener: () => {},
      document,
      innerHeight: 1,
      innerWidth: 1,
      localStorage: storage,
      location,
      navigator,
      removeEventListener: () => {},
      screen,
      sessionStorage: storage,
    };
    const globals = {
      document,
      localStorage: storage,
      location,
      navigator,
      screen,
      sessionStorage: storage,
      window,
    };
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, { configurable: true, value });
      t.after(() => Reflect.deleteProperty(globalThis, key));
    }
    t.mock.method(globalThis, 'fetch', () =>
      Promise.resolve(new Response('{}', { status: 200 })),
    );
    const { posthog } = await import('posthog-js');

    const app = posthog.init(
      TOKEN,
      createAnalyticsConfig(TOKEN, 'https://ingest.example', undefined),
      'app',
    );
    t.after(async () => {
      await app.shutdown();
    });
    assert.equal(app.config.persistence, 'memory');
    assert.equal(app.config.respect_dnt, true);
    app.capture('homepage_view');
    assert.equal(app.is_capturing(), true);
    assert.deepEqual(cookies.filter(isPersisted), []);
    assert.deepEqual(stored.filter(isPersisted), []);

    // Control: the SDK default would set a ph_ cookie in this fixture.
    const control = posthog.init(
      TOKEN,
      {
        ...createAnalyticsConfig(TOKEN, 'https://ingest.example', undefined),
        persistence: 'localStorage+cookie',
      },
      'control',
    );
    t.after(async () => {
      await control.shutdown();
    });
    control.capture('homepage_view');
    assert.ok(cookies.some(isPersisted));

    navigator.doNotTrack = '1';
    const dnt = posthog.init(
      TOKEN,
      createAnalyticsConfig(TOKEN, 'https://ingest.example', undefined),
      'dnt',
    );
    t.after(async () => {
      await dnt.shutdown();
    });
    assert.equal(dnt.is_capturing(), false);
  },
);
