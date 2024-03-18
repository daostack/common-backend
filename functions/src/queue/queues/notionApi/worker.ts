import { WorkerPro, Job } from "@taskforcesh/bullmq-pro";
import { NotionApiJobEnum } from "./constants";
import { ProcessorDef } from "../../types";
import { QueuesEnum } from "../../constants";
import { connection } from "../../config";
import {
  syncAllNotionDbsJobHandle,
  syncDiscussionToNotionJobHandle,
  syncNotionDbSaveUpdatedPagesJobHandle,
  syncNotionDbJobHandle,
  syncNotionDbProcessPagesJobHandle,
} from "./jobs";

const jobHandlers: Record<NotionApiJobEnum, ProcessorDef> = {
  [NotionApiJobEnum.SyncDiscussionToNotion]: {
    handle: syncDiscussionToNotionJobHandle,
  },
  [NotionApiJobEnum.SyncNotionDb]: {
    handle: syncNotionDbJobHandle,
  },
  [NotionApiJobEnum.SyncAllNotionDbs]: {
    handle: syncAllNotionDbsJobHandle,
  },
  [NotionApiJobEnum.SyncNotionDb_ProcessPages]: {
    handle: syncNotionDbProcessPagesJobHandle,
  },
  [NotionApiJobEnum.SyncNotionDb_SaveUpdatedPages]: {
    handle: syncNotionDbSaveUpdatedPagesJobHandle,
  },
};

const processJob = async (job: Job<any, any, NotionApiJobEnum>) => {
  const processor = jobHandlers[job.name];

  if (processor) {
    await processor.handle(job);
  } else {
    throw new Error(`Processor not found for job: ${job.name}`);
  }
};

export class NotionApiWorker extends WorkerPro<any, any, NotionApiJobEnum> {
  constructor() {
    super(QueuesEnum.NOTION_API, processJob, {
      connection,
      concurrency: 50,
      group: {
        limit: {
          max: 3,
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
