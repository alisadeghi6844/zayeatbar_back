import { ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
export declare class IsIranianMobileConstraint implements ValidatorConstraintInterface {
    validate(text: unknown): boolean;
    defaultMessage(args: ValidationArguments): string;
}
export declare function IsIranianMobile(): PropertyDecorator;
