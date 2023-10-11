import { Timestamp } from "firebase-admin/firestore";
import { commonsDb } from "../../commons/db/common";
import { userDb } from "../db";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { isDefined } from "../../util/isDefined";
import * as opentelemetry from "@opentelemetry/api";
import { InboxItemsSubcollection } from "../db/inbox/InboxCollection";
import { chatChannelDb } from "../../chat/db/chatChannel";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { isNil } from "lodash";
import { getInboxCounter } from "../business/getInboxCounter";
import { InboxItem } from "../../shared/interfaces";
import { isInboxItemUnread } from "../business/isInboxItemUnread";

export const getInbox = async (
  userId: string,
  {
    startAfter,
    limit = 10,
    filters,
  }: {
    startAfter: Timestamp | undefined;
    limit: number | undefined;
    filters?: { unread?: boolean };
  }
) => {
  await userDb.get(userId, true);

  let inboxQuery = InboxItemsSubcollection(userId).orderBy("updatedAt", "desc");

  const inbox: InboxItem[] = [];
  let lastInboxQueryResults: InboxItem[] | undefined;
  let currentStartAfter = startAfter;
  let breakAttempts = 0;
  while (
    inbox.length < limit &&
    (lastInboxQueryResults === undefined ||
      lastInboxQueryResults.length === limit) &&
    breakAttempts < 100
  ) {
    breakAttempts++;
    if (currentStartAfter) {
      inboxQuery = inboxQuery.startAfter(currentStartAfter);
    }
    lastInboxQueryResults = (await inboxQuery.limit(limit).get()).docs.map(
      (item) => item.data()
    );
    currentStartAfter =
      lastInboxQueryResults[lastInboxQueryResults.length - 1]?.updatedAt;
    if (filters?.unread) {
      const filteredResults = (
        await Promise.all(
          lastInboxQueryResults.map(async (item) => {
            const isUnread = await isInboxItemUnread(item, userId);
            return isUnread ? item : undefined;
          })
        )
      ).filter(isDefined);
      lastInboxQueryResults = filteredResults;
    }
    inbox.push(...lastInboxQueryResults.slice(0, limit - inbox.length));
  }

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

  let inboxCounter = 0;
  const tracer = opentelemetry.trace.getTracer("getInboxCounter");
  await tracer.startActiveSpan("getInboxCounter", async (span) => {
    inboxCounter = await getInboxCounter(userId);
    span.end();
  });

  return {
    inboxWithMetadata,
    inboxCounter,
    firstDocTimestamp,
    lastDocTimestamp,
    count: inbox.length,
    hasMore: inbox.length === limit,
  };
};
