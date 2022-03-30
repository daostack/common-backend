
import { commonRouter } from '../../util';
import { revoke } from '../controllers';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';
import { env } from '../../shared/configs/env';

export const routerRevoke = commonRouter();

if (env.environment !== ENVIRONMENTS.PRODUCTION) {
  routerRevoke.get('/subscription/revoke', revoke);
}

