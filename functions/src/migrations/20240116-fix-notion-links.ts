import { Client } from "@notionhq/client";
import { CommonNotionIntegrationCollection } from "../commons/db/commonNotionIntegration";
import { commonNotionIntegrationSecretDb } from "../commons/db/commonNotionIntegrationSecret";
import { NotionSyncLogCollection } from "../notion/db";
import { DbOperationType, whereOperation } from "../util";
import { env } from "../shared/configs";
import { commonFeedDb } from "../commons/db/commonFeed";
import { FeedObjectTypes } from "../shared/interfaces";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import fs from "fs";

const migration = async () => {
  const notionIntegrationSnap = CommonNotionIntegrationCollection.get();
  const failedDocs: [string, string][] = [];
  for (const notionIntegrationDoc of (await notionIntegrationSnap).docs) {
    const secrets = await commonNotionIntegrationSecretDb.get(
      { id: notionIntegrationDoc.id },
      false,
      { type: DbOperationType.NonAtomic }
    );
    if (!secrets) continue;
    const syncLogsSnap = await NotionSyncLogCollection(
      notionIntegrationDoc.id
    ).get();
    const notion = new Client({
      auth: secrets.token,
    });
    for (const syncLogDoc of syncLogsSnap.docs) {
      const syncLog = syncLogDoc.data();
      if (!syncLog.notionPageId || !syncLog.discussionId) continue;

      let feedObject = await commonFeedDb.get(
        {
          commonId: notionIntegrationDoc.id,
          id: syncLog.discussionId,
          type: FeedObjectTypes.Discussion,
        },
        false
      );

      if (!feedObject) {
        feedObject = (
          await whereOperation(
            { type: DbOperationType.NonAtomic },
            CommonFeedSubcollection(notionIntegrationDoc.id)
              .where("data.discussionId", "==", syncLog.discussionId)
              .where("isDeleted", "==", false)
          )
        ).docs[0]?.data();
      }

      if (!feedObject) {
        continue;
      }

      console.log(
        `${env.endpoints.appDomain}/commons/${notionIntegrationDoc.id}?item=${feedObject.id}`
      );
      await notion.pages
        .update({
          page_id: syncLog.notionPageId,
          properties: {
            Common: {
              type: "url",
              url: `${env.endpoints.appDomain}/commons/${notionIntegrationDoc.id}?item=${feedObject.id}`,
            },
          },
        })
        .catch(() => {
          console.log(
            "Failed to update",
            notionIntegrationDoc.id,
            syncLogDoc.id
          );
          failedDocs.push([notionIntegrationDoc.id, syncLogDoc.id]);
        });
    }
  }
  fs.writeFileSync("failed.json", JSON.stringify(failedDocs, null, 2));
};

(async () => await migration())();
