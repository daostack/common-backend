import { Client, isFullPage } from "@notionhq/client";
import { FlowJobPro, Job } from "@taskforcesh/bullmq-pro";
import { number, object, string } from "yup";
import { commonNotionIntegrationSecretDb } from "../../../../commons/db/commonNotionIntegrationSecret";
import {
  DbOperationConfig,
  DbOperationType,
  getAppContext,
  runManagerTransactionBatch,
} from "../../../../util";
import {
  CommonNotionIntegrationCollection,
  commonNotionIntegrationDb,
} from "../../../../commons/db/commonNotionIntegration";
import {
  NotionPageCollection,
  notionPageDb,
} from "../../../../notion/db/notionPage";
import { QueuesEnum } from "../../../constants";
import { NotionPagesJobEnum } from "../../notionPages";
import { db } from "../../../../settings";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NotionApiJobEnum } from "../constants";

const syncNotionDbJobDataSchema = object({
  integrationId: string().required(),
  scheduledAt: string().required(),
  totalPages: number().optional().default(undefined),
});

export async function syncNotionDbJobHandle(job: Job) {
  const { integrationId, scheduledAt, totalPages } =
    await syncNotionDbJobDataSchema.validate(job.data);
  await db.recursiveDelete(NotionPageCollection(integrationId));
  await commonNotionIntegrationDb.update(
    { id: integrationId },
    {
      ...(totalPages &&
        totalPages > 0 && {
          lastSuccessfulSyncAt: Timestamp.fromDate(new Date(scheduledAt)),
        }),
      syncLease: FieldValue.delete(),
    },
    { type: DbOperationType.NonAtomic }
  );
  const { queuesManager } = getAppContext();
  const redisClient = await queuesManager.notionApiQueue.client;
  await redisClient.del(
    `${QueuesEnum.NOTION_API}_extra:syncNotionDb_${job.id}:completedPages`
  );
}

export async function syncNotionDbJobFailed(job: Job, _error: Error) {
  const { integrationId } = await syncNotionDbJobDataSchema.validate(job.data);
  await commonNotionIntegrationDb.update(
    { id: integrationId },
    {
      syncLease: FieldValue.delete(),
    },
    { type: DbOperationType.NonAtomic }
  );
  const { queuesManager } = getAppContext();
  const redisClient = await queuesManager.notionApiQueue.client;
  await redisClient.del(
    `${QueuesEnum.NOTION_API}_extra:syncNotionDb_${job.id}:completedPages`
  );
}

const syncNotionDbSaveUpdatedPagesJobDataSchema = object({
  rootJobId: string().required(),
  integrationId: string().required(),
  startCursor: string().optional().default(undefined),
});

export async function syncNotionDbSaveUpdatedPagesJobHandle(job: Job) {
  const { rootJobId, integrationId, startCursor } =
    await syncNotionDbSaveUpdatedPagesJobDataSchema.validate(job.data);

  const [integration, integrationSecret] = await Promise.all([
    db.runTransaction(async (transaction) => {
      const integrationRef =
        CommonNotionIntegrationCollection.doc(integrationId);
      const integrationDoc = await transaction.get(integrationRef);
      const data = integrationDoc.data();

      if (!data) {
        throw new Error("Integration does not exist");
      }

      if (data.syncLease) {
        throw new Error("Lease already taken, try later.");
      }

      transaction.update(integrationRef, {
        "syncLease.status": "pending",
        "syncLease.jobId": rootJobId,
      });

      return data;
    }),
    commonNotionIntegrationSecretDb.get({ id: integrationId }, true, {
      type: DbOperationType.NonAtomic,
    }),
  ]);

  const notion = new Client({
    auth: integrationSecret.token,
  });

  let notionAfter = integration.lastSuccessfulSyncAt?.toDate();
  if (notionAfter) {
    // Remove seconds and milliseconds
    notionAfter = new Date(
      notionAfter.getFullYear(),
      notionAfter.getMonth(),
      notionAfter.getDate(),
      notionAfter.getHours(),
      notionAfter.getMinutes()
    );
    // remove 1 second
    notionAfter.setSeconds(notionAfter.getSeconds() - 1);
  }

  let nextCursor: string | null | undefined = startCursor;
  do {
    const response = await notion.databases.query({
      filter: {
        timestamp: "last_edited_time",
        last_edited_time: {
          after: notionAfter?.toISOString() || new Date(0).toISOString(),
        },
      },
      page_size: 100,
      database_id: integration.databaseId,
      start_cursor: nextCursor,
    });
    await runManagerTransactionBatch(async (manager) => {
      const dbConfig: DbOperationConfig = {
        type: DbOperationType.TransactionManager,
        manager,
      };
      await Promise.all(
        response.results.map(async (page) => {
          if (page.object === "page" && isFullPage(page)) {
            await notionPageDb.add(
              { commonId: integrationId, id: page.id },
              { data: page },
              dbConfig
            );
          }
        })
      );
    });
    nextCursor = response.next_cursor;
    await job.updateData({ ...job.data, startCursor: nextCursor });
  } while (nextCursor);
}

export async function syncNotionDbSaveUpdatedPagesJobFailed(
  job: Job,
  _error: Error
) {
  const { integrationId } =
    await syncNotionDbSaveUpdatedPagesJobDataSchema.validate(job.data);
  if (!_error.message.includes("Lease already taken")) {
    await commonNotionIntegrationDb.update(
      { id: integrationId },
      {
        syncLease: FieldValue.delete(),
      },
      { type: DbOperationType.NonAtomic }
    );
  }
  const { queuesManager } = getAppContext();
  const redisClient = await queuesManager.notionApiQueue.client;
  await redisClient.del(
    `${QueuesEnum.NOTION_API}_extra:syncNotionDb_${job.id}:completedPages`
  );
}

const syncNotionDbProcessPagesJobDataSchema = object({
  rootJobId: string().required(),
  integrationId: string().required(),
});

export async function syncNotionDbProcessPagesJobHandle(job: Job) {
  const { rootJobId, integrationId } =
    await syncNotionDbProcessPagesJobDataSchema.validate(job.data);
  const { queuesManager } = getAppContext();
  const pagesSnap = await NotionPageCollection(integrationId).get();

  const parentJob = await Job.fromId(queuesManager.notionApiQueue, rootJobId);
  if (parentJob) {
    try {
      const { queuesManager } = getAppContext();
      const redisClient = await queuesManager.notionApiQueue.client;
      await redisClient.set(
        `${QueuesEnum.NOTION_API}_extra:syncNotionDb_${rootJobId}:completedPages`,
        0
      );
      await parentJob.updateData({
        ...parentJob.data,
        totalPages: pagesSnap.size,
      });
    } catch (err) {
      console.warn(
        "Failed to update syncNotionDbProcessPages parent job data",
        err
      );
    }
  }

  await Promise.all(
    pagesSnap.docs.map(async (page) => {
      await queuesManager.notionPagesQueue.add(
        NotionPagesJobEnum.SyncNotionPage,
        { pageId: page.id, integrationId },
        {
          group: { id: integrationId },
          ...(job.parent && {
            parent: { id: job.parent.id, queue: job.parent.queueKey },
          }),
        }
      );
    })
  );
}

export function getSyncNotionDbFlowJobConfig(
  integrationId: string
): FlowJobPro {
  const jobId = `syncNotionDb_${integrationId}_${new Date().getTime()}`;

  return {
    name: NotionApiJobEnum.SyncNotionDb,
    queueName: QueuesEnum.NOTION_API,
    data: {
      integrationId: integrationId,
      scheduledAt: new Date().toISOString(),
    },
    opts: {
      group: { id: integrationId },
      jobId: jobId,
    },
    children: [
      {
        name: NotionApiJobEnum.SyncNotionDb_ProcessPages,
        data: {
          rootJobId: jobId,
          integrationId: integrationId,
        },
        queueName: QueuesEnum.NOTION_API,
        opts: {
          group: { id: integrationId },
          failParentOnFailure: true,
        },
        children: [
          {
            name: NotionApiJobEnum.SyncNotionDb_SaveUpdatedPages,
            data: {
              rootJobId: jobId,
              integrationId: integrationId,
            },
            queueName: QueuesEnum.NOTION_API,
            opts: {
              group: { id: integrationId },
              failParentOnFailure: true,
            },
          },
        ],
      },
    ],
  };
}
