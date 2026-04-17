import 'express';
import { SystemRole } from './common/enums';

declare global {
  namespace Express {
    interface Request {
      /** Set by AuthGuard / OptionalAuthGuard after verifying access JWT */
      user?: {
        id: string;
        sub?: string;
        systemRole?: SystemRole;
        iat?: number;
        exp?: number;
        [key: string]: unknown;
      };
      /** Set by TempTokenAuthGuard after validating OTP registration JWT */
      tempRegistration?: { phone: string };
    }
  }
}

export {};
