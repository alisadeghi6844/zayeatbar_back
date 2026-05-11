import type { Application, Request } from 'express';

/**
 * Call once at bootstrap on the raw Express app so `req.ip` respects
 * `X-Forwarded-For` / proxy hops (see Express "trust proxy").
 *
 * - `TRUST_PROXY=false` | `0` — off (default in development when unset).
 * - `TRUST_PROXY=true` | `1` — trust one hop (typical single reverse proxy).
 * - `TRUST_PROXY=<n>` — trust `n` proxy hops.
 * - If unset and `NODE_ENV=production`, defaults to **one** hop.
 */
export function configureExpressTrustProxy(expressApp: Application): void {
  if (typeof expressApp?.set !== 'function') {
    return;
  }
  const trust = process.env.TRUST_PROXY;
  if (trust === 'false' || trust === '0') {
    expressApp.set('trust proxy', false);
    return;
  }
  if (trust && /^\d+$/.test(trust)) {
    expressApp.set('trust proxy', parseInt(trust, 10));
    return;
  }
  if (trust === 'true' || trust === '1') {
    expressApp.set('trust proxy', 1);
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    expressApp.set('trust proxy', 1);
  }
}

function forwardedHeadersTrusted(): boolean {
  const trust = process.env.TRUST_PROXY;
  if (trust === 'false' || trust === '0') {
    return false;
  }
  if (trust === 'true' || trust === '1' || (trust && /^\d+$/.test(trust))) {
    return true;
  }
  return process.env.NODE_ENV === 'production';
}

function firstHeaderClientIp(req: Request, name: string): string | undefined {
  const v = req.headers[name];
  if (typeof v === 'string' && v.trim()) {
    return v.split(',')[0].trim();
  }
  if (Array.isArray(v) && v[0]) {
    return String(v[0]).split(',')[0].trim();
  }
  return undefined;
}

/** IPv4-mapped IPv6 and loopback normalization for readable storage. */
export function normalizeIpForStorage(ip: string): string {
  let s = ip.trim();
  if (s.startsWith('::ffff:')) {
    s = s.slice(7);
  }
  if (s === '::1') {
    return '127.0.0.1';
  }
  return s.slice(0, 45);
}

/**
 * Client IP for logging / `lastLoginIp`.
 * When not trusting proxies, only connection-derived addresses are used (no spoofable `X-Forwarded-For`).
 */
export function getClientIp(req: Request): string | undefined {
  let raw: string | undefined;

  if (forwardedHeadersTrusted()) {
    raw =
      firstHeaderClientIp(req, 'cf-connecting-ip') ??
      firstHeaderClientIp(req, 'true-client-ip') ??
      firstHeaderClientIp(req, 'x-real-ip') ??
      firstHeaderClientIp(req, 'x-forwarded-for') ??
      (typeof req.ip === 'string' ? req.ip : undefined) ??
      req.socket?.remoteAddress;
  } else {
    raw =
      (typeof req.ip === 'string' ? req.ip : undefined) ??
      req.socket?.remoteAddress;
  }

  if (typeof raw !== 'string' || !raw.trim()) {
    return undefined;
  }
  return normalizeIpForStorage(raw);
}

export function getClientUserAgent(req: Request): string | undefined {
  const ua = req.headers['user-agent'];
  return typeof ua === 'string' ? ua.slice(0, 512) : undefined;
}
