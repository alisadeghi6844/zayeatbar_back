import { SetMetadata } from '@nestjs/common';

export const SKIP_STANDARD_RESPONSE_KEY = 'skipStandardResponse';

/** When set, {@link ResponseInterceptor} returns the handler result as-is (no success/data/timestamp wrap). */
export const SkipStandardResponse = () =>
  SetMetadata(SKIP_STANDARD_RESPONSE_KEY, true);
