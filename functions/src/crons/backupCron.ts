import * as functions from "firebase-functions";

import { env } from "../shared/configs";
import { ENVIRONMENTS } from "../shared/enums";
import { backupUtil } from "../util/backup";

export const backup = functions
  .region(...env.functions.defaultRegion)
  .pubsub.schedule("0 */3 * * *")
  .onRun(async () => {
    if (env.environment === ENVIRONMENTS.PRODUCTION) {
      logger.info("🚀 Beginning backup procedure");

      await backupUtil();

      logger.info("✨ Backup procedure done successfully");
    }
  });
