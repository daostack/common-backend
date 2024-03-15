import { Job } from "@taskforcesh/bullmq-pro";
import { syncNotionDb } from "../../../../notion/business";
import { object, string } from "yup";

const jobDataSchema = object({
  integrationid: string().required(),
});

export async function syncNotionDbJobHandle(job: Job) {
  const { integrationid } = await jobDataSchema.validate(job.data);
  await syncNotionDb(integrationid).catch((err) => {
    if (err instanceof Error && err.message.includes("Lease already taken")) {
      return;
    }
    throw err;
  });
}
