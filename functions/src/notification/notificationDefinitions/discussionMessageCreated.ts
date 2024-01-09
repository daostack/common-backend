import { isNil, isArray, chunk } from "lodash";
import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { richTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";
import { discussionMessageDb, discussionDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import {
  Common,
  CommonFeedObject,
  Discussion,
  DiscussionMessage,
  DiscussionMessageOwnerType,
  FeedObjectTypes,
  NotificationDefinition,
  NotificationUserFilter,
  SystemDiscussionMessageType,
  User,
  UserPushNotificationPreference,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { db } from "../../settings";
import {
  COLLECTIONS,
  DISCUSSION_PREDEFINED_TYPES,
  SUBCOLLECTIONS,
} from "../../shared/enums";
import { getDiscussionFeedItems } from "../../commons/business/getFeedItems";
import { DbOperationType } from "../../util";

export interface DiscussionMessageNotificationData {
  sender?: User;
  senderType: DiscussionMessageOwnerType;
  discussionOwner: User;
  reciever?: User;
  discussionMessage: DiscussionMessage;
  commonData: Common;
  path: string;
  discussion: Discussion;
  parentCommonName: string;
  feedItem?: CommonFeedObject;
  discussionMessageText: string;
}

export const discussionMessageCreated: NotificationDefinition = {
  data: async (
    messageId: string
  ): Promise<DiscussionMessageNotificationData> => {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(
      messageId,
      true
    );
    const discussion = await discussionDb.getDiscussion(
      discussionMessage.discussionId,
      true
    );
    const proposal = await proposalsDb.get(
      discussionMessage.discussionId,
      false
    );
    const commonId = discussionMessage.commonId || proposal?.data.args.commonId;

    if (isNil(commonId)) throw new Error("commonId not found");

    const common = await commonsDb.get(commonId, true);
    const parentCommonName = common?.directParent?.commonId
      ? (await commonsDb.get(common?.directParent?.commonId, true)).name
      : "";

    let reciever = undefined;

    const feedItem = await commonFeedDb.get(
      {
        id: proposal?.id || discussion.id,
        commonId,
      },
      false
    );

    // TODO: Linked stream. Get the feed item from the linked stream if not found in the current stream
    const path = `inbox?item=${feedItem?.id}&message=${discussionMessage.id}}`;

    try {
      if (discussionMessage.parentId) {
        const parentMessage = await discussionMessageDb.getDiscussionMessage(
          discussionMessage.parentId,
          true
        );
        if (parentMessage.ownerType === DiscussionMessageOwnerType.User) {
          reciever = await userDb.get(parentMessage.ownerId, true);
        }
      }
    } catch (e) {
      logger.error("reciever not found", { discussionMessage });
    }

    let discussionMessageText: string = discussionMessage.text ?? "";

    try {
      const parsedMessage = JSON.parse(discussionMessage.text);

      if (isArray(parsedMessage)) {
        discussionMessageText = richTextToPlainText(parsedMessage);
      }
    } catch (e) {
      logger.notice("failed to parse discussionMessage.text, using default", {
        discussionMessage,
      });
    }

    return {
      ...(discussionMessage.ownerType === DiscussionMessageOwnerType.User
        ? {
            sender: await userDb.get(discussionMessage.ownerId, true),
            senderType: DiscussionMessageOwnerType.User,
          }
        : {
            senderType: DiscussionMessageOwnerType.System,
          }),
      discussionOwner: await userDb.get(discussion.ownerId, true),
      reciever,
      discussionMessage,
      commonData: await commonsDb.get(commonId, true),
      path,
      discussion,
      parentCommonName,
      feedItem,
      discussionMessageText,
    };
  },
  notification: async ({
    sender,
    commonData,
    path,
    discussionMessageText,
    discussion,
    discussionMessage,
  }: DiscussionMessageNotificationData) => {
    const senderName = !isNil(sender) ? getUserFullName(sender) : "";
    return {
      senderName,
      title: `${commonData.name} \\ ${discussion.title}`,
      body: senderName
        ? `${senderName}: ${discussionMessageText}`
        : discussionMessageText,
      createdAt: discussionMessage.createdAt,
      avatar: sender?.photoURL,
      mentions: discussionMessage.mentions,
      isReply: !isNil(discussionMessage.parentId),
      hasImage: !!discussionMessage.images?.length,
      hasFile: !!discussionMessage.files?.length,
      path,
    };
  },
  fcmMessage: async ({
    commonData,
    discussionMessageText,
    sender,
    feedItem,
    discussion,
  }: DiscussionMessageNotificationData) => {
    const senderName = !isNil(sender) ? getUserFullName(sender) : "";

    return {
      data: {
        commonId: commonData.id,
        ...(feedItem && {
          feedItemId: feedItem?.id,
        }),
      },
      notification: {
        title: `${commonData.name} \\ ${discussion.title}`,
        body: senderName
          ? `${senderName}: ${discussionMessageText}`
          : discussionMessageText,
      },
      apns: {
        payload: {
          aps: {
            threadId: `${COLLECTIONS.Discussion}-${discussion.id}`,
          },
        },
      },
    };
  },
  userFilter: async ({
    discussionMessage,
  }: DiscussionMessageNotificationData) => {
    const result: NotificationUserFilter = { push: [] };
    // Space creation message should be notified by the message in the parent common
    if (
      discussionMessage.ownerType === DiscussionMessageOwnerType.System &&
      discussionMessage.systemMessageType ===
        SystemDiscussionMessageType.CommonCreated &&
      discussionMessage.systemMessageData.commonId ===
        discussionMessage.commonId &&
      discussionMessage.systemMessageData.commonType === "space"
    ) {
      return result;
    }

    const discussionId = discussionMessage.discussionId;
    const [discussion, discussionCommon, parentDiscussionMessage] =
      await Promise.all([
        discussionDb.getDiscussion(discussionId, true),
        commonsDb.get(discussionMessage.commonId, true),
        discussionMessage.parentId
          ? discussionMessageDb.getDiscussionMessage(
              discussionMessage.parentId,
              true
            )
          : Promise.resolve(undefined),
      ]);

    if (
      discussionMessage.ownerType === DiscussionMessageOwnerType.System &&
      discussionMessage.systemMessageType ===
        SystemDiscussionMessageType.FeedItemCreated &&
      discussionMessage.systemMessageData.commonId ===
        discussionMessage.commonId &&
      discussionCommon.directParent &&
      discussion.predefinedType === DISCUSSION_PREDEFINED_TYPES.HOME &&
      discussionMessage.systemMessageData.feedItemType ==
        FeedObjectTypes.Discussion
    ) {
      const createdDiscussion = await discussionDb.getDiscussion(
        discussionMessage.systemMessageData.feedItemDataId,
        true
      );
      if (
        createdDiscussion.predefinedType === DISCUSSION_PREDEFINED_TYPES.HOME
      ) {
        return result;
      }
    }

    const commonFeedObjects = await getDiscussionFeedItems(discussion, {
      type: DbOperationType.NonAtomic,
    });

    const userSet = new Set<string>();

    const feedItemIds = commonFeedObjects.map(([feedObject]) => feedObject.id);

    await Promise.all(
      chunk(feedItemIds, 30).map(async (feedItemIdGroup) => {
        if (feedItemIdGroup.length === 0) return;
        const followsSnap = await db
          .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
          .where("feedItemId", "in", feedItemIdGroup)
          .get();

        const followers = followsSnap.docs.flatMap((doc) => {
          const userId = doc.data().userId;
          if (typeof userId !== "string") return [];
          return userId;
        });

        for (const follower of followers) {
          userSet.add(follower);
        }
      })
    );

    if (discussionMessage.ownerType === DiscussionMessageOwnerType.System) {
      if (discussionMessage.systemMessageData.userId) {
        userSet.delete(discussionMessage.systemMessageData.userId);
      }
    } else {
      userSet.delete(discussionMessage.ownerId);
    }

    const users = await userDb.getMany({ ids: [...userSet] });
    await Promise.all(
      users.map(async (user) => {
        if (
          user.pushNotificationPreference ===
          UserPushNotificationPreference.None
        ) {
          return;
        }
        if (
          !user.pushNotificationPreference ||
          user.pushNotificationPreference === UserPushNotificationPreference.All
        ) {
          result.push.push(user.uid);
          return;
        }

        const isUserMentioned = discussionMessage.mentions?.includes(user.uid);
        if (isUserMentioned) {
          if (
            user.pushNotificationPreference ===
            UserPushNotificationPreference.Important
          ) {
            result.push.push(user.uid);
          }
          return;
        }

        const isUserReply =
          parentDiscussionMessage?.ownerType ===
            DiscussionMessageOwnerType.User &&
          parentDiscussionMessage.ownerId === user.uid;
        if (isUserReply) {
          if (
            user.pushNotificationPreference ===
            UserPushNotificationPreference.Important
          ) {
            result.push.push(user.uid);
          }
          return;
        }
      })
    );

    return result;
  },
};
