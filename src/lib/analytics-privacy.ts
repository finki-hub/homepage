/* eslint-disable camelcase -- PostHog configuration and wire fields use snake_case. */
import type { CaptureResult, PostHogConfig } from 'posthog-js';

import { sanitizeException } from './analytics-errors.ts';
import { pageviewReferrerKind } from './analytics-referrer.ts';
import {
  CHAT_URL,
  DISCORD_URL,
  GITHUB_URL,
  LEARNIFY_URL,
  SHELL_URL,
} from './constants.ts';

export const SERVICE = 'homepage';

// Only the public entrance links in constants.ts and i18n.ts have a metric.
const SERVICE_LINKS = new Map([
  ['https://courses.finki-hub.com/', 'courses-listing'],
  ['https://dalieispitna.finki-hub.com/', 'dali-e-ispitna'],
  ['https://payments.finki-hub.com/', 'payment-orders'],
  ['https://recordings.finki-hub.com/', 'recordings'],
  ['https://theses.finki-hub.com/', 'theses-listing'],
  ['https://timetables.finki-hub.com/', 'schedules'],
  [`${CHAT_URL}/`, 'chat'],
  [`${LEARNIFY_URL}/`, 'learnify'],
  [`${SHELL_URL}/`, 'shell'],
  [DISCORD_URL, 'discord'],
  [GITHUB_URL, 'github'],
]);
const SERVICE_IDS = new Set(SERVICE_LINKS.values());
const UUID_PATTERN = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/iu;
const REVISION_PATTERN = /^[\da-f]{40}$/u;
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/u;
const HOST_PATTERN = /^[\d.:a-z-]{1,253}$/iu;
const QUERY_OR_HASH = /[#?]/u;
const OTHER_PATH = '/:other';
const WEB_VITALS = ['CLS', 'FCP', 'INP', 'LCP'];
const DEVICE_FIELDS = ['$browser', '$device_type', '$os'];
const MAX_DEVICE_LENGTH = 64;
const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_PATTERN.test(value);

export const serviceForLink = (href: string): string | undefined => {
  try {
    const url = new URL(href);
    if (url.username || url.password) return undefined;
    url.search = '';
    url.hash = '';
    return SERVICE_LINKS.get(url.href);
  } catch {
    return undefined;
  }
};

// Only the metric values: the `_event` objects carry URLs and DOM targets.
const webVitalsValues = (
  input: Record<string, unknown>,
): Record<string, number> => {
  const values: Record<string, number> = {};
  for (const metric of WEB_VITALS) {
    const key = `$web_vitals_${metric}_value`;
    const value = input[key];
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0)
      values[key] = value;
  }
  return values;
};

// The site has one page; any other path is a mistyped or foreign one.
const knownPath = (pathname: string): string =>
  pathname === '/' ? pathname : OTHER_PATH;

// Origin and path only: the query and fragment can carry visitor data.
const pageUrl = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.origin + knownPath(url.pathname)
      : undefined;
  } catch {
    return undefined;
  }
};

const pagePath = (value: unknown): string | undefined =>
  typeof value === 'string' && value.startsWith('/')
    ? knownPath(value.split(QUERY_OR_HASH, 1)[0] ?? '')
    : undefined;

const pageProperties = (
  input: Record<string, unknown>,
): Record<string, string> => {
  const properties: Record<string, string> = {};
  const host = input['$host'];
  if (typeof host === 'string' && HOST_PATTERN.test(host))
    properties['$host'] = host;
  const currentUrl = pageUrl(input['$current_url']);
  if (currentUrl !== undefined) properties['$current_url'] = currentUrl;
  const pathname = pagePath(input['$pathname']);
  if (pathname !== undefined) properties['$pathname'] = pathname;
  return properties;
};

const commonProperties = (
  input: Record<string, unknown>,
  revision: unknown,
): Record<string, unknown> => {
  const properties: Record<string, unknown> = {};
  if (typeof revision === 'string' && REVISION_PATTERN.test(revision))
    properties['app_revision'] = revision;
  if (
    typeof input['$lib_version'] === 'string' &&
    VERSION_PATTERN.test(input['$lib_version'])
  )
    properties['$lib_version'] = input['$lib_version'];
  for (const field of [
    'distinct_id',
    '$device_id',
    '$session_id',
    '$window_id',
  ]) {
    if (isUuid(input[field])) properties[field] = input[field];
  }
  for (const field of DEVICE_FIELDS) {
    const value = input[field];
    if (
      typeof value === 'string' &&
      value !== '' &&
      value.length <= MAX_DEVICE_LENGTH
    )
      properties[field] = value;
  }
  return properties;
};

// The fields specific to each allowed event; null drops the event.
const eventProperties = (
  event: string,
  input: Record<string, unknown>,
): null | Record<string, unknown> => {
  switch (event) {
    case '$exception':
      return sanitizeException(input, SERVICE);
    case '$pageview':
      return {
        ...pageProperties(input),
        referrer_kind: pageviewReferrerKind(input['navigation_type']),
      };
    case '$web_vitals': {
      const vitals = webVitalsValues(input);
      return Object.keys(vitals).length > 0
        ? { ...vitals, ...pageProperties(input) }
        : null;
    }
    case 'homepage_view':
      return {};
    case 'service_navigation_intent': {
      const serviceId = input['service_id'];
      return typeof serviceId === 'string' && SERVICE_IDS.has(serviceId)
        ? { service_id: serviceId }
        : null;
    }
    default:
      return null;
  }
};

// Rebuild BOTH levels: SDK/caller $set, $set_once and future fields are not safe.
export const sanitizeAnalyticsEvent = (
  event: CaptureResult | null,
  token: string,
  revision: unknown,
): CaptureResult | null => {
  if (!event || !isUuid(event.uuid)) return null;
  const input = event.properties;
  const fields = eventProperties(event.event, input);
  if (!fields) return null;

  const properties: Record<string, unknown> = {
    $geoip_disable: true,
    $lib: 'web',
    $process_person_profile: false,
    analytics_schema_version: 2,
    service: SERVICE,
    token,
    ...fields,
    ...commonProperties(input, revision),
  };
  return {
    event: event.event,
    properties,
    ...(event.timestamp instanceof Date &&
      Number.isFinite(event.timestamp.getTime()) && {
        // Recreate the Date: caller-owned toJSON must not become a wire field.
        // eslint-disable-next-line unicorn/prefer-temporal -- PostHog requires a Date timestamp.
        timestamp: new Date(event.timestamp),
      }),
    uuid: event.uuid,
  };
};

export const createAnalyticsConfig = (
  token: string,
  host: string,
  revision: unknown,
): Partial<PostHogConfig> => ({
  advanced_disable_flags: true,
  api_host: host,
  autocapture: false,
  before_send: (event) => sanitizeAnalyticsEvent(event, token, revision),
  capture_dead_clicks: false,
  capture_exceptions: false,
  capture_heatmaps: false,
  capture_pageleave: false,
  capture_pageview: false,
  // Web vitals only: no network timing, and no attribution (it carries DOM targets).
  capture_performance: {
    network_timing: false,
    web_vitals: true,
    web_vitals_attribution: false,
  },
  disable_capture_url_hashes: true,
  disable_conversations: true,
  disable_external_dependency_loading: true,
  disable_scroll_properties: true,
  disable_session_recording: true,
  disable_surveys: true,
  disableDeviceModel: true,
  // These separate transports bypass event before_send.
  logs: { beforeSend: () => null, captureConsoleLogs: false },
  metrics: { beforeSend: () => null, network: false },
  // No cookies or localStorage: a visitor is not followed across subdomains.
  persistence: 'memory',
  person_profiles: 'never',
  rageclick: false,
  respect_dnt: true,
  save_campaign_params: false,
  save_referrer: false,
});
