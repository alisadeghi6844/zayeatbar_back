"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IsIranianMobileConstraint = void 0;
exports.IsIranianMobile = IsIranianMobile;
const class_validator_1 = require("class-validator");
const iranian_phone_util_1 = require("../utils/iranian-phone.util");
let IsIranianMobileConstraint = class IsIranianMobileConstraint {
    validate(text) {
        if (typeof text !== 'string') {
            return false;
        }
        return (0, iranian_phone_util_1.normalizeIranianMobile)(text) !== null;
    }
    defaultMessage(args) {
        return `${args.property} must be a valid Iranian mobile number`;
    }
};
exports.IsIranianMobileConstraint = IsIranianMobileConstraint;
exports.IsIranianMobileConstraint = IsIranianMobileConstraint = __decorate([
    (0, class_validator_1.ValidatorConstraint)({ name: 'isIranianMobile', async: false })
], IsIranianMobileConstraint);
function IsIranianMobile() {
    return (0, class_validator_1.Validate)(IsIranianMobileConstraint);
}
//# sourceMappingURL=is-iranian-mobile.validator.js.map