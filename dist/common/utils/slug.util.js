"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugify = slugify;
function slugify(input) {
    const raw = String(input ?? '').trim().toLowerCase();
    if (!raw)
        return '';
    const digitsMap = {
        '۰': '0',
        '۱': '1',
        '۲': '2',
        '۳': '3',
        '۴': '4',
        '۵': '5',
        '۶': '6',
        '۷': '7',
        '۸': '8',
        '۹': '9',
        '٠': '0',
        '١': '1',
        '٢': '2',
        '٣': '3',
        '٤': '4',
        '٥': '5',
        '٦': '6',
        '٧': '7',
        '٨': '8',
        '٩': '9',
    };
    const normalizedDigits = raw.replace(/[۰-۹٠-٩]/g, (d) => digitsMap[d] ?? d);
    const dashed = normalizedDigits.replace(/[\s_]+/g, '-');
    const cleaned = dashed
        .replace(/[^\p{L}\p{N}-]+/gu, '')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    return cleaned;
}
//# sourceMappingURL=slug.util.js.map