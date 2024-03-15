import { WorkerPro, Job } from "@taskforcesh/bullmq-pro";
import { NotionApiJobEnum } from "./constants";
import { ProcessorDef } from "../../types";
import { QueuesEnum } from "../../constants";
import { connection } from "../../config";
import { syncDiscussionToNotionJobHandle } from "./jobs";

const jobHandlers: Record<NotionApiJobEnum, ProcessorDef> = {
  [NotionApiJobEnum.SyncDiscussionToNotion]: {
    handle: syncDiscussionToNotionJobHandle,
  },
  [NotionApiJobEnum.SyncNotionDb]: {
    handle: syncDiscussionToNotionJobHandle,
  },
  [NotionApiJobEnum.SyncAllNotionDbs]: {
    handle: syncDiscussionToNotionJobHandle,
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
      group: {
        limit: {
          max: 3,
          duration: 1000,
        },
      },
    });
  }
}
