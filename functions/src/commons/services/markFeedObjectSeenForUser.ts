import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { FeedObjectTypes, LastSeenEntity } from "../../shared/interfaces";
import dayjs from "dayjs";
import { isNil } from "lodash";
import { userDb } from "../../users/db";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { TransactionManagerOperationConfig } from "../../util";
import { getDiscussionFeedItems } from "../business/getFeedItems";

export const markFeedObjectSeenForUser = async (
  payload: MarkFeedObjectSeenForUser,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { userId, lastSeenId, type } = payload;

  const selectedCommonFeedObject = await commonFeedDb.getByObjectId(
    payload.feedObjectId,
    payload.commonId,
    true,
    dbConfig
  );

  let commonFeedObjects = [
    [selectedCommonFeedObject, payload.commonId] as const,
  ];
  if (selectedCommonFeedObject.data.type === FeedObjectTypes.Discussion) {
    const discussion = await discussionDb.getDiscussion(
      selectedCommonFeedObject.data.id,
      true,
      dbConfig
    );
    commonFeedObjects = await getDiscussionFeedItems(discussion, dbConfig);
  }

  let shouldUpdateInbox = false;

  await Promise.all(
    commonFeedObjects.map(async ([feedObject, commonId]) => {
      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        feedObject.id,
        userId,
        commonId,
        false,
        dbConfig
      );

      const lastSeenAt = Timestamp.now();

      if (!feedObjectUserUnique) {
        return await commonFeedObjectUserUniqueDb.add(
          {
            createdAt: Timestamp.now(),
            feedObjectId: feedObject.id,
            userId,
            count: 0,
            seenOnce: true,
            seen: true,
            hasUnseenMention: false,
            lastSeenAt,
            ...(!isNil(lastSeenId) && !isNil(type)
              ? { lastSeen: { id: lastSeenId, type } }
              : {}),
          },
          commonId,
          dbConfig
        );
      }

      if (
        !isNil(lastSeenId) &&
        feedObjectUserUnique?.lastSeen?.id !== lastSeenId
      ) {
        if (type !== LastSeenEntity.DiscussionMessage) {
          throw "Not implemented";
        }

        const currentLastSeenId = feedObjectUserUnique?.lastSeen?.id;
        let currentLastSeenAt = feedObjectUserUnique?.lastSeenAt;
        if (currentLastSeenId) {
          const currentLastSeenObject =
            await discussionMessageDb.getDiscussionMessage(
              currentLastSeenId,
              false
            );
          if (currentLastSeenObject?.createdAt) {
            currentLastSeenAt = currentLastSeenObject?.createdAt;
          }
        }

        const nextLastSeenObject =
          await discussionMessageDb.getDiscussionMessage(
            lastSeenId,
            true,
            dbConfig
          );

        const nextLastSeenAt = dayjs(nextLastSeenObject.createdAt.toDate());

        if (
          !currentLastSeenAt ||
          nextLastSeenAt.isAfter(currentLastSeenAt.toDate()) ||
          (lastSeenId !== currentLastSeenId &&
            nextLastSeenAt.isSameOrBefore(currentLastSeenAt.toDate()))
        ) {
          await commonFeedObjectUserUniqueDb.update(
            commonId,
            feedObjectUserUnique.id,
            {
              lastSeen: {
                id: lastSeenId,
                type,
              },
              lastSeenAt,
              count: 0,
              seenOnce: true,
              seen: true,
              hasUnseenMention: false,
            },
            true,
            dbConfig
          );
        }
      } else if (isNil(feedObjectUserUnique?.lastSeen)) {
        await commonFeedObjectUserUniqueDb.update(
          commonId,
          feedObjectUserUnique.id,
          {
            count: 0,
            seenOnce: true,
            lastSeenAt,
            seen: true,
          },
          true,
          dbConfig
        );
      } else if (!isNil(lastSeenId) && !isNil(type)) {
        await commonFeedObjectUserUniqueDb.update(
          commonId,
          feedObjectUserUnique.id,
          {
            lastSeen: {
              id: lastSeenId,
              type,
            },
            lastSeenAt,
            count: 0,
            seenOnce: true,
            seen: true,
            hasUnseenMention: false,
          },
          true,
          dbConfig
        );
      } else {
        await commonFeedObjectUserUniqueDb.update(
          commonId,
          feedObjectUserUnique.id,
          {
            lastSeenAt,
            seenOnce: true,
            seen: true,
            hasUnseenMention: false,
          },
          true,
          dbConfig
        );
      }

      shouldUpdateInbox = true;
    })
  );

  if (shouldUpdateInbox) {
    await userDb.update(userId, {
      inboxCounter: await getInboxCounter(userId),
    });
  }
};
