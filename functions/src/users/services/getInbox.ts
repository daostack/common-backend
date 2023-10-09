import { Timestamp } from "firebase-admin/firestore";
import { commonsDb } from "../../commons/db/common";
import { userDb } from "../db";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { isDefined } from "../../util/isDefined";
import { InboxItemsSubcollection } from "../db/inbox/InboxCollection";
import { chatChannelDb } from "../../chat/db/chatChannel";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { isNil } from "lodash";
import { getInboxCounter } from "../business/getInboxCounter";

export const getInbox = async (
  userId: string,
  {
    startAfter,
    limit = 10,
  }: { startAfter: Timestamp | undefined; limit: number | undefined }
) => {
  await userDb.get(userId, true);

  let inboxQuery = InboxItemsSubcollection(userId).orderBy("updatedAt", "desc");

  if (startAfter) {
    inboxQuery = inboxQuery.startAfter(startAfter);
  }

  const inbox = (await inboxQuery.limit(limit).get()).docs.map((item) =>
    item.data()
  );

  const feedItemFollows = inbox.filter(
    (item) => item.type === "FeedItemFollow"
  );
  const chatChannels = inbox.filter((item) => item.type === "ChatChannel");

  const chatChannelsWithMetadata = (
    await Promise.all(
      chatChannels.map(
        async (item) => await chatChannelDb.get(item.itemId, true)
      )
    )
  ).filter(isDefined);
  const feedItemFollowsWithMetadata = (
    await Promise.all(
      feedItemFollows.map(async ({ itemId }) => {
        const feedItemFollow = await feedItemFollowsDb.getByObjectId(
          itemId,
          userId,
          false
        );

        if (isNil(feedItemFollow)) return;

        const common = await commonsDb.get(feedItemFollow.commonId, false);
        if (!common) {
          logger.warn(
            `Common ${feedItemFollow.commonId} not found for feedItemFollow ${feedItemFollow.id} for user ${feedItemFollow.userId}`
          );
          return undefined;
        }

        let parentCommonName;

        if (common?.directParent?.commonId) {
          parentCommonName = (
            await commonsDb.get(common.directParent.commonId, false)
          )?.name;
        }

        const feedItem = await commonFeedDb.getByObjectId(
          feedItemFollow.feedItemId,
          feedItemFollow.commonId,
          false
        );

        if (!feedItem) {
          return undefined;
        }

        return {
          ...feedItemFollow,
          feedItem,
          commonName: common?.name,
          parentCommonName,
          commonAvatar: common.image,
        };
      })
    )
  ).filter(isDefined);

  const inboxWithMetadata = {
    chatChannels: chatChannelsWithMetadata,
    feedItemFollows: feedItemFollowsWithMetadata,
  };

  const firstDocTimestamp = inbox[0]?.updatedAt || null;
  const lastDocTimestamp = inbox[inbox.length - 1]?.updatedAt || null;

  const inboxCounter = await getInboxCounter(userId);

  return {
    inboxWithMetadata,
    inboxCounter,
    firstDocTimestamp,
    lastDocTimestamp,
    count: inbox.length,
    hasMore: inbox.length === limit,
  };
};
