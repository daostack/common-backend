import { scheduleRepeatableJobs } from "../queue/schedules";
import { initializeWorkers } from "../queue/workers";
import { getAppContext, runWithAppContext } from "../util";

async function main() {
  process.on("SIGINT", async () => {
    const { queuesManager } = getAppContext();
    await queuesManager.close();
  });

  initializeWorkers();

  await scheduleRepeatableJobs();
}

runWithAppContext(main);
