import { Job } from "@taskforcesh/bullmq-pro";

export interface ProcessorDef {
  handle: (job: Job) => Promise<any>;
  completed?: (job: Job) => void;
  failed?: (job: Job, error: Error) => void | Promise<void>;
}
