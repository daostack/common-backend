import { Job } from "@taskforcesh/bullmq-pro";

export async function syncNotionDbJobHandle(job: Job) {
  console.log("syncNotionDbJobHandle", job.data);
  return;
}
