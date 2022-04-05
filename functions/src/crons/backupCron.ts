import * as functions from 'firebase-functions';
import { env } from '../shared/configs/env';
import { ENVIRONMENTS } from '../shared/enums/ENVIRONMENTS';
import backupUtil from '../util/backup';

export const backup = functions.pubsub
  .schedule('0 */3 * * *')
  .onRun(async () => {
    if (env.environment === ENVIRONMENTS.PRODUCTION) {
      logger.info('🚀 Beginning backup procedure');

      await backupUtil.backup();

      logger.info('✨ Backup procedure done successfully');
    }
  });
