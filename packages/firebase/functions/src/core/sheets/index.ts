import * as functions from 'firebase-functions';

import { updateTables } from './sheet';
import { runtimeOptions } from '../../constants';

export const updateTablesCron = functions
  .runWith(runtimeOptions)
  .pubsub
  .schedule('0 */1 * * *') // At every hour
  .onRun(async () => {
    logger.info('🚀 Beginning update table procedure');

    await updateTables();

    logger.info('✨ Tables updated');
  });
