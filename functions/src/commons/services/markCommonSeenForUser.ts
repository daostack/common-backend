import { MarkCommonSeenForUser } from "../../shared/schemas";
import { userDb } from "../../users/db";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { TransactionManagerOperationConfig, whereOperation } from "../../util";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { markFeedObjectSeenForUser } from "./markFeedObjectSeenForUser";
import { discussionMessageCollection } from "../../discussion/db/discussionMessage";
import { FeedObjectTypes, LastSeenEntity } from "../../shared/interfaces";

export const markCommonSeenForUser = async (
  payload: MarkCommonSeenForUser,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { userId, commonId } = payload;
  const feedObjects = (
    await whereOperation(
      dbConfig,
      CommonFeedSubcollection(commonId).where("isDeleted", "==", false)
    )
  ).docs;

  await Promise.all(
    feedObjects.map(async (feedObjectDoc) => {
      const feedObject = feedObjectDoc.data();
      let discussionId: string | undefined;
      if (feedObject?.data.type === FeedObjectTypes.Discussion) {
        discussionId = feedObject.data.id;
      } else {
        discussionId = feedObject.data.discussionId ?? undefined;
      }
      if (!discussionId) return;
      const lastMessage = (
        await discussionMessageCollection
          .where("discussionId", "==", discussionId)
          .orderBy("createdAt", "desc")
          .limit(1)
          .get()
      ).docs[0]?.data();
      await markFeedObjectSeenForUser(
        {
          feedObjectId: feedObject.id,
          commonId,
          lastSeenId: lastMessage.id,
          type: LastSeenEntity.DiscussionMessage,
          userId,
          updateInbox: false,
        },
        dbConfig
      );
    })
  );

  await userDb.update(userId, {
    inboxCounter: await getInboxCounter(userId),
  });
};
