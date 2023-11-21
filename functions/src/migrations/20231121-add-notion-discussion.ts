import { discussionDb } from "../discussion/db";
import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { NotionSyncLog } from "../shared/interfaces";

const migration = async () => {
  const syncLogs = await db.collectionGroup(SUBCOLLECTIONS.SyncLogs).get();

  await Promise.all(
    syncLogs.docs.map(async (syncLogDoc) => {
      const syncLog = syncLogDoc.data() as NotionSyncLog;
      if (!syncLog.notionPageId || !syncLog.discussionId) return;
      const discussion = await discussionDb.getDiscussion(
        syncLog.discussionId,
        false
      );
      if (!discussion || discussion.notion?.pageId) return;
      console.log("update", syncLog.discussionId);
      await discussionDb.updateDiscussion(discussion.id, {
        notion: {
          disabled: discussion.notion?.disabled ?? false,
          pageId: syncLog.notionPageId,
        },
      });
    })
  );
};

(async () => await migration())();
