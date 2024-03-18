import { Worker } from "@taskforcesh/bullmq-pro";
import { QueuesEnum } from "./constants";
import { NotionApiWorker, NotionPagesWorker } from "./queues";

/**
 * Initialize workers by binding an event listener to it
 */
export function initializeWorkers() {
  const WorkerMap = new Map<QueuesEnum, Worker<any, any, any>>([
    [QueuesEnum.NOTION_API, new NotionApiWorker()],
    [QueuesEnum.NOTION_PAGES, new NotionPagesWorker()],
  ]);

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
