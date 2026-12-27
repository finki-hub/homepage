import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'vite';

import { formatNumber } from '../src/lib/format-number.ts';
import { isLanguage, languageNames, translations } from '../src/lib/i18n.ts';

const NO_BREAK_SPACE = '\u{A0}';

test('only available languages are accepted from browser storage', () => {
  for (const language of Object.keys(translations)) {
    assert.ok(isLanguage(language));
  }
  for (const unsupported of [
    null,
    undefined,
    '',
    'de',
    'sq-AL',
    'constructor',
    '__proto__',
  ]) {
    assert.equal(isLanguage(unsupported), false);
  }
  assert.deepEqual(Object.keys(languageNames), Object.keys(translations));
});

test('production HTML contains localized defaults before JavaScript runs', async () => {
  const result = await build({
    build: { write: false },
    envDir: false,
    logLevel: 'silent',
  });
  let output;
  if (Array.isArray(result)) {
    output = result.flatMap((bundle) => bundle.output);
  } else if ('output' in result) {
    output = result.output;
  } else {
    assert.fail('Vite returned a watcher instead of a build output');
  }

  const asset = output.find(
    (item) => item.type === 'asset' && item.fileName === 'index.html',
  );
  assert.ok(asset?.type === 'asset');
  const html =
    typeof asset.source === 'string'
      ? asset.source
      : new TextDecoder().decode(asset.source);
  const { metadata } = translations.mk;

  assert.ok(html.includes('<html lang="mk">'));
  assert.ok(html.includes(`<title>${metadata.title}</title>`));
  assert.ok(html.includes(`content="${metadata.description}"`));
  assert.ok(html.includes('property="og:locale" content="mk_MK"'));
  assert.ok(html.includes(`property="og:title" content="${metadata.title}"`));
  assert.ok(html.includes(`name="twitter:title" content="${metadata.title}"`));
  assert.equal(html.includes('__LOCALIZED_'), false);
  assert.ok(html.includes('https://finki-hub.com/og-image.png'));
  assert.ok(html.includes('rel="canonical" href="https://finki-hub.com"'));
});

test('translations preserve resource ordering, repository names and footer labels', () => {
  const english = translations.en;
  for (const translation of Object.values(translations)) {
    assert.deepEqual(
      translation.platforms.items.map(({ url }) => url),
      english.platforms.items.map(({ url }) => url),
    );
    assert.deepEqual(
      translation.projects.items.map(({ name, tags }) => ({ name, tags })),
      english.projects.items.map(({ name, tags }) => ({ name, tags })),
    );
    assert.ok(translation.footer.disclaimer.includes(translation.brand));
    assert.ok(translation.footer.otherPlatforms.trim());
    assert.equal(
      translation.overview.cards.length,
      english.overview.cards.length,
    );
    assert.equal(
      translation.community.features.length,
      english.community.features.length,
    );
  }
});

test('numbers use Macedonian and Albanian separators without locale data', (context) => {
  context.mock.method(Intl.NumberFormat, 'supportedLocalesOf', () => []);
  assert.equal(formatNumber(12_345, 'mk'), '12.345');
  assert.equal(formatNumber(1_234, 'sq'), '1234');
  assert.equal(formatNumber(12_345, 'sq'), `12${NO_BREAK_SPACE}345`);
});
