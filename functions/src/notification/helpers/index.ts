import { env } from '../../shared/configs/env';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';

export const testFlag = (): string => env.environment === ENVIRONMENTS.STAGING || env.environment === ENVIRONMENTS.DEV ? '[TEST] ' : '';
