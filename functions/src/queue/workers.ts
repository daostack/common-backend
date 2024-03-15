import { QueuesEnum } from "./constants";
import { NotionApiWorker } from "./queues";

/**
 * Initialize workers by binding an event listener to it
 */
export function initializeWorkers() {
  const WorkerMap = new Map([[QueuesEnum.NOTION_API, new NotionApiWorker()]]);

  WorkerMap.forEach((worker) => {
    worker.on("error", (err: Error) => {
      console.error(err);
    });
  });

  process.on("SIGINT", async () => {
    await Promise.allSettled(
      Array.from(WorkerMap.values()).map((worker) => worker.close())
    );
  });
}
