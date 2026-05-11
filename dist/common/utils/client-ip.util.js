"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureExpressTrustProxy = configureExpressTrustProxy;
exports.normalizeIpForStorage = normalizeIpForStorage;
exports.getClientIp = getClientIp;
exports.getClientUserAgent = getClientUserAgent;
function configureExpressTrustProxy(expressApp) {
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
function forwardedHeadersTrusted() {
    const trust = process.env.TRUST_PROXY;
    if (trust === 'false' || trust === '0') {
        return false;
    }
    if (trust === 'true' || trust === '1' || (trust && /^\d+$/.test(trust))) {
        return true;
    }
    return process.env.NODE_ENV === 'production';
}
function firstHeaderClientIp(req, name) {
    const v = req.headers[name];
    if (typeof v === 'string' && v.trim()) {
        return v.split(',')[0].trim();
    }
    if (Array.isArray(v) && v[0]) {
        return String(v[0]).split(',')[0].trim();
    }
    return undefined;
}
function normalizeIpForStorage(ip) {
    let s = ip.trim();
    if (s.startsWith('::ffff:')) {
        s = s.slice(7);
    }
    if (s === '::1') {
        return '127.0.0.1';
    }
    return s.slice(0, 45);
}
function getClientIp(req) {
    let raw;
    if (forwardedHeadersTrusted()) {
        raw =
            firstHeaderClientIp(req, 'cf-connecting-ip') ??
                firstHeaderClientIp(req, 'true-client-ip') ??
                firstHeaderClientIp(req, 'x-real-ip') ??
                firstHeaderClientIp(req, 'x-forwarded-for') ??
                (typeof req.ip === 'string' ? req.ip : undefined) ??
                req.socket?.remoteAddress;
    }
    else {
        raw =
            (typeof req.ip === 'string' ? req.ip : undefined) ??
                req.socket?.remoteAddress;
    }
    if (typeof raw !== 'string' || !raw.trim()) {
        return undefined;
    }
    return normalizeIpForStorage(raw);
}
function getClientUserAgent(req) {
    const ua = req.headers['user-agent'];
    return typeof ua === 'string' ? ua.slice(0, 512) : undefined;
}
//# sourceMappingURL=client-ip.util.js.map