import { onSchedule } from "firebase-functions/v2/scheduler";
import { env } from "../shared/configs";
import { ENVIRONMENTS } from "../shared/enums";
import { backupUtil } from "../util/backup";

export const backup = onSchedule("0 */3 * * *", async () => {
  if (env.environment === ENVIRONMENTS.PRODUCTION) {
    logger.info("🚀 Beginning backup procedure");

    await backupUtil();

    logger.info("✨ Backup procedure done successfully");
  }
});
