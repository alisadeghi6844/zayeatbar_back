import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  Validate,
} from 'class-validator';
import { normalizeIranianMobile } from '../utils/iranian-phone.util';

@ValidatorConstraint({ name: 'isIranianMobile', async: false })
export class IsIranianMobileConstraint implements ValidatorConstraintInterface {
  validate(text: unknown): boolean {
    if (typeof text !== 'string') {
      return false;
    }
    return normalizeIranianMobile(text) !== null;
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property} must be a valid Iranian mobile number`;
  }
}

/** Shorthand for `@Validate(IsIranianMobileConstraint)`. */
export function IsIranianMobile() {
  return Validate(IsIranianMobileConstraint);
}
