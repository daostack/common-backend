import { Timestamp } from "firebase-admin/firestore";
import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { isDefined } from "../../util/isDefined";
import { InboxItemsSubcollection } from "../db/inbox/InboxCollection";
import { chatChannelDb } from "../../chat/db/chatChannel";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { isNil } from "lodash";
import { getInboxCounter } from "../business/getInboxCounter";
import { userDb } from "../db";
import { getUserDisplayName } from "../../util/user";
import { InboxItem } from "../../shared/interfaces";
import { discussionDb } from "../../discussion/db";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import Fuse from "fuse.js";

export const getInbox = async (
  userId: string,
  {
    startAfter,
    limit = 10,
    filters,
  }: {
    startAfter: Timestamp | undefined;
    limit: number | undefined;
    filters?: { unread?: boolean; searchTerm?: string };
  }
) => {
  let inboxQuery = InboxItemsSubcollection(userId).orderBy(
    "itemUpdatedAt",
    "desc"
  );

  const { searchTerm } = filters || {};

  if (filters?.unread) {
    inboxQuery = inboxQuery.where("unread", "==", true);
  }

  if (startAfter) {
    inboxQuery = inboxQuery.startAfter(startAfter);
  }

  if (limit && !searchTerm) {
    inboxQuery = inboxQuery.limit(limit);
  }

  const inbox = (await inboxQuery.get()).docs.map((doc) => doc.data());

  const feedItemFollows = inbox.filter(
    (item) => item.type === "FeedItemFollow"
  ) as Extract<InboxItem, { type: "FeedItemFollow" }>[];
  const chatChannels = inbox.filter(
    (item) => item.type === "ChatChannel"
  ) as Extract<InboxItem, { type: "ChatChannel" }>[];
  const [chatChannelsWithMetadata, feedItemFollowsWithMetadata] =
    await Promise.all([
      Promise.all(
        chatChannels.map(async (item) => {
          const chatChannel = await chatChannelDb.get(item.itemId, false);
          if (!chatChannel) {
            return undefined;
          }
          const participants = (
            await Promise.all(
              chatChannel.participants.map(async (participantId) => {
                const participantUser = await userDb.get(participantId, false);
                return participantUser;
              })
            )
          ).filter(isDefined);
          let title = participants
            .filter((participant) => participant.uid !== userId)
            .map((participant) => getUserDisplayName(participant))
            .join(", ");
          return {
            chatChannel,
            itemUpdatedAt: item.itemUpdatedAt,
            type: "ChatChannel" as const,
            title,
          };
        })
      ).then((results) => results.filter(isDefined)),
      Promise.all(
        feedItemFollows.map(async (item) => {
          const { itemId } = item;
          const feedItemFollow = await feedItemFollowsDb.getByObjectId(
            itemId,
            userId,
            false
          );

          if (isNil(feedItemFollow)) {
            logger.warn(
              `FeedItemFollow ${itemId} not found for user ${userId} in inbox`
            );
            return undefined;
          }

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
            logger.warn(
              `FeedItem ${feedItemFollow.feedItemId} not found for feedItemFollow ${feedItemFollow.id} for user ${feedItemFollow.userId}`
            );
            return undefined;
          }

          let title: string | undefined = undefined;
          if (item.discussionId && searchTerm) {
            const discussion = await discussionDb.getDiscussion(
              item.discussionId,
              false
            );
            if (discussion) {
              title = discussion.title;
              if (
                discussion.predefinedType === DISCUSSION_PREDEFINED_TYPES.HOME
              ) {
                const common = await commonsDb.get(item.commonId, false);
                if (common) {
                  title = `${common.name} - ${discussion.title}`;
                }
              }
            }
          }

          return {
            type: "FeedItemFollow" as const,
            title,
            itemUpdatedAt: item.itemUpdatedAt,
            feedItemFollowWithMetadata: {
              ...feedItemFollow,
              feedItem,
              commonName: common?.name,
              parentCommonName,
              commonAvatar: common.image,
            },
          };
        })
      ).then((results) => results.filter(isDefined)),
    ]);

  let inboxWithMetadata = {
    chatChannels: chatChannelsWithMetadata.map((item) => item.chatChannel),
    feedItemFollows: feedItemFollowsWithMetadata.map(
      (item) => item.feedItemFollowWithMetadata
    ),
  };
  let firstDocTimestamp = inbox[0]?.itemUpdatedAt || null;
  let lastDocTimestamp = inbox[inbox.length - 1]?.itemUpdatedAt || null;
  let count = inbox.length;
  if (searchTerm) {
    const fuse = new Fuse(
      [...chatChannelsWithMetadata, ...feedItemFollowsWithMetadata],
      {
        keys: ["title"],
        ignoreLocation: true,
        threshold: 0.2,
      }
    );

    let searchResults = fuse.search(searchTerm);

    if (limit) {
      searchResults = searchResults.slice(0, limit);
    }

    inboxWithMetadata = {
      chatChannels: searchResults.flatMap((result) =>
        result.item.type === "ChatChannel" ? [result.item.chatChannel] : []
      ),
      feedItemFollows: searchResults.flatMap((result) =>
        result.item.type === "FeedItemFollow"
          ? [result.item.feedItemFollowWithMetadata]
          : []
      ),
    };

    firstDocTimestamp = searchResults[0]?.item.itemUpdatedAt || null;
    lastDocTimestamp =
      searchResults[searchResults.length - 1]?.item.itemUpdatedAt || null;
    count = searchResults.length;
  }

  let inboxCounter = 0;
  inboxCounter = await getInboxCounter(userId);

  return {
    inboxWithMetadata,
    inboxCounter,
    firstDocTimestamp,
    lastDocTimestamp,
    count,
    hasMore: count === limit,
  };
};
