import { isNil, isArray } from "lodash";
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
  NotificationDefinition,
  User,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { limitRecipients } from "../business/limitRecipients";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { Url } from "../../shared/schemas";
import { Timestamp } from "firebase-admin/firestore";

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
    discussionMessage,
  }: DiscussionMessageNotificationData): Promise<{
    senderName: string;
    title: string;
    body: string;
    createdAt: Timestamp;
    avatar: Url;
    mentions: string[];
    isReply: boolean;
    hasImage: boolean;
    hasFile: boolean;
    path: string;
  }> => ({
    senderName: !isNil(sender) ? getUserFullName(sender) : "",
    title: commonData.name,
    body: discussionMessage.text,
    createdAt: discussionMessage.createdAt,
    avatar: sender?.photoURL,
    mentions: discussionMessage.mentions,
    isReply: !isNil(discussionMessage.parentId),
    hasImage: !!discussionMessage.images?.length,
    hasFile: !!discussionMessage.files?.length,
    path,
  }),
  fcmMessage: async ({
    commonData,
    discussionMessageText,
    discussion,
  }: DiscussionMessageNotificationData) => ({
    notification: {
      title: commonData.name,
      body: discussionMessageText,
    },
    apns: {
      payload: {
        aps: {
          threadId: `${COLLECTIONS.Discussion}-${discussion.id}`,
        },
      },
    },
  }),
  userFilter: async ({
    discussionMessage,
  }: DiscussionMessageNotificationData) => {
    const discussionId = discussionMessage.discussionId;
    const discussion = await discussionDb.getDiscussion(discussionId, true);

    const commonFeedObject = await commonFeedDb.get(
      {
        id: discussion.id,
        commonId: discussion.commonId,
      },
      true
    );

    const discussionFollowers = (
      await db
        .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
        .where("feedItemId", "==", commonFeedObject.id)
        .get()
    ).docs.map((doc) => doc.data().userId);

    const discussionOwner = discussion?.ownerId;
    const userSet = new Set([
      ...discussionFollowers,
      ...(await limitRecipients(
        discussionOwner,
        discussionId,
        discussionMessage.ownerType === DiscussionMessageOwnerType.User
          ? discussionMessage.ownerId
          : undefined
      )),
    ]);
    userSet.delete(discussionOwner);
    return [...userSet];
  },
};
