import { QuerySnapshot } from "firebase-admin/firestore";
import { getDiscussionFeedItems } from "../commons/business/getFeedItems";
import { commonFeedDb } from "../commons/db/commonFeed";
import { executeDeleteDiscussion } from "../discussion/business/discussion/deleteDiscussion";
import { discussionCollection } from "../discussion/db/discussion/discussionCollection";
import { db } from "../settings";
import { EVENT_TYPES, SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObject, FeedObjectTypes } from "../shared/interfaces";
import {
  DbOperationType,
  createEvent,
  getOperation,
  runManagerTransaction,
  updateOperation,
} from "../util";

const migration = async () => {
  const discussionsSnap = await discussionCollection
    .where("isDeleted", "==", false)
    .get();
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      discussionsSnap.docs.map(async (discussionDoc) => {
        const discussion = discussionDoc.data();
        if (discussion.proposalId || discussion.predefinedType) return;
        const commonFeedObjects = await getDiscussionFeedItems(discussion, {
          type: DbOperationType.NonAtomic,
        });
        if (!commonFeedObjects.length) {
          await executeDeleteDiscussion(discussion, undefined, dbConfig);
          console.log(`Deleted discussion ${discussion.id}`);
        } else if (
          !commonFeedObjects.some(
            ([_, commonId]) => commonId === discussion.commonId
          )
        ) {
          const notLinkedCommonIds = commonFeedObjects
            .map(([_, commonId]) => commonId)
            .filter(
              (commonId) => !discussion.linkedCommonIds.includes(commonId)
            );
          if (notLinkedCommonIds.length > 0) {
            await updateOperation(dbConfig, discussionDoc.ref, {
              commonId: notLinkedCommonIds[0],
            });
            console.log(`Updated discussion ${discussion.id}`);
          }
        }
      })
    );
  });

  const discussionFeedObjects = (await db
    .collectionGroup(SUBCOLLECTIONS.CommonFeed)
    .get()) as QuerySnapshot<CommonFeedObject>;
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      discussionFeedObjects.docs.map(async (feedObjectDoc) => {
        const commonId = feedObjectDoc.ref.parent.parent?.id;
        const feedObject = feedObjectDoc.data();
        if (feedObject.data.type !== FeedObjectTypes.Discussion) return;
        const discussion = await getOperation(
          dbConfig,
          discussionCollection.doc(feedObject.data.id)
        );
        if (!discussion || discussion.data()?.isDeleted) {
          await commonFeedDb.deleteDocument(feedObjectDoc.ref, dbConfig);
          if (commonId) {
            await createEvent(
              {
                type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
                objectIds: [commonId, feedObject.id],
                data: {
                  sourceAction: "delete",
                },
              },
              dbConfig
            );
          }
          console.log(`Deleted feed object ${feedObject.id}`);
        }
      })
    );
  });
};

(async () => await migration())();
