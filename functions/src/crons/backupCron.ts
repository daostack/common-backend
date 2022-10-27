import * as functions from 'firebase-functions';
import { VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { env } from '../shared/configs/env';
import { VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { ENVIRONMENTS } from '../shared/enums/ENVIRONMENTS';
import { backupUtil } from '../util/backup';

export const backup = functions.runWith(VPC_CONNECTOR).pubsub
  .schedule('0 */3 * * *')
  .onRun(async () => {
    if (env.environment === ENVIRONMENTS.PRODUCTION) {
      logger.info('🚀 Beginning backup procedure');

      await backupUtil();

      logger.info('✨ Backup procedure done successfully');
    }
  });
