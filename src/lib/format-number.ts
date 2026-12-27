import type { Language } from './i18n.ts';

const languageLocales: Record<Language, string> = {
  en: 'en-GB',
  mk: 'mk-MK',
  sq: 'sq-AL',
  tr: 'tr-TR',
};

const NO_BREAK_SPACE = '\u{A0}';

// Chrome ships no Macedonian or Albanian number and date data, so Intl silently
// falls back to the browser's own locale. Those languages are then formatted as
// en-US with their own separators.
const FALLBACK_SEPARATORS: Partial<
  Record<Language, { decimal: string; group: string }>
> = {
  mk: { decimal: ',', group: '.' },
  sq: { decimal: ',', group: NO_BREAK_SPACE },
};

export const formatNumber = (value: number, language: Language): string => {
  const locale = languageLocales[language];
  const separators = FALLBACK_SEPARATORS[language];
  return !separators || Intl.NumberFormat.supportedLocalesOf(locale).length > 0
    ? new Intl.NumberFormat(locale).format(value)
    : new Intl.NumberFormat('en-US')
        .formatToParts(value)
        .map(({ type, value: text }) =>
          type === 'decimal' || type === 'group' ? separators[type] : text,
        )
        .join('');
};
