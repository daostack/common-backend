import { WorkerPro, Job } from "@taskforcesh/bullmq-pro";
import { NotionPagesJobEnum } from "./constants";
import { ProcessorDef } from "../../types";
import { QueuesEnum } from "../../constants";
import { connection } from "../../config";
import { syncNotionPageJobHandle } from "./jobs";

const jobHandlers: Record<NotionPagesJobEnum, ProcessorDef> = {
  [NotionPagesJobEnum.SyncNotionPage]: {
    handle: syncNotionPageJobHandle,
  },
};

const processJob = async (job: Job<any, any, NotionPagesJobEnum>) => {
  const processor = jobHandlers[job.name];

  if (processor) {
    await processor.handle(job);
  } else {
    throw new Error(`Processor not found for job: ${job.name}`);
  }
};

export class NotionPagesWorker extends WorkerPro<any, any, NotionPagesJobEnum> {
  constructor() {
    super(QueuesEnum.NOTION_PAGES, processJob, {
      connection,
      concurrency: 50,
      group: {
        limit: {
          max: 2,
          duration: 1000,
        },
      },
      removeOnComplete: {
        age: 3600, // keep up to 1 hour
        count: 1000, // keep up to 1000 jobs
      },
      removeOnFail: {
        age: 24 * 3600, // keep up to 24 hours
      },
    });
  }
}
