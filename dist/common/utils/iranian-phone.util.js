"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeIranianMobile = normalizeIranianMobile;
function normalizeIranianMobile(input) {
    let digits = input.trim().replace(/\D/g, '');
    if (digits.startsWith('00')) {
        digits = digits.slice(2);
    }
    if (digits.startsWith('98') && digits.length === 12) {
        const subscriber = digits.slice(2);
        if (/^9\d{9}$/.test(subscriber)) {
            return `+98${subscriber}`;
        }
        return null;
    }
    if (digits.length === 11 && digits.startsWith('0') && /^09\d{9}$/.test(digits)) {
        return `+98${digits.slice(1)}`;
    }
    if (digits.length === 10 && /^9\d{9}$/.test(digits)) {
        return `+98${digits}`;
    }
    return null;
}
//# sourceMappingURL=iranian-phone.util.js.map