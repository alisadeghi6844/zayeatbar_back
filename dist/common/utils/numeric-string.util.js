"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeNumericScaleString = normalizeNumericScaleString;
function normalizeNumericScaleString(value) {
    if (value === null || value === undefined) {
        return '';
    }
    const s = String(value).trim();
    if (s === '' || !s.includes('.')) {
        return s;
    }
    const negative = s.startsWith('-');
    const unsigned = negative ? s.slice(1) : s;
    const [intPart, fracPart] = unsigned.split('.');
    if (fracPart === undefined) {
        return s;
    }
    const fracTrimmed = fracPart.replace(/0+$/, '');
    const sign = negative ? '-' : '';
    if (fracTrimmed.length === 0) {
        return sign + intPart;
    }
    return sign + intPart + '.' + fracTrimmed;
}
//# sourceMappingURL=numeric-string.util.js.map