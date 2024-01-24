import { FieldValue } from "firebase-admin/firestore";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import {
  ArgumentError,
  CommonError,
  DbOperationConfig,
  createEvent,
  updateOperation,
} from "../../util";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  CommonFeedObject,
  Discussion,
  DiscussionMessageOwnerType,
  FeedObjectTypes,
  SystemDiscussionMessageType,
  User,
} from "../../shared/interfaces";
import { createDiscussionCommonFeedObject } from "./createCommonFeedObject/createDiscussionCommonFeedObject";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { v4 } from "uuid";
import { commonsDb } from "../db/common";
import { userDb } from "../../users/db";

export async function linkDiscussionFeedObject(
  args: {
    feedObject: CommonFeedObject;
    targetCommonId: string;
    sourceCommonId: string;
    userId: string;
  },
  dbConfig: DbOperationConfig
) {
  const { feedObject, targetCommonId, sourceCommonId, userId } = args;
  if (feedObject.data.type !== FeedObjectTypes.Discussion) {
    throw new ArgumentError("feedObject.data.type", feedObject.data.type);
  }

  const discussionId = feedObject.data.id;
  const [discussion, sourceCommon, targetCommon, user] = await Promise.all([
    discussionDb.getDiscussion(discussionId, true),
    commonsDb.get(sourceCommonId, true, dbConfig),
    commonsDb.get(targetCommonId, true, dbConfig),
    userDb.get(userId, true, dbConfig),
  ]);

  if (discussion.linkedCommonIds.includes(targetCommonId)) {
    throw new CommonError("Already linked");
  }

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    linkedCommonIds: FieldValue.arrayUnion(targetCommonId),
  });

  const linkedFeedObject = await createDiscussionCommonFeedObject(
    { discussion, overrideCommonId: targetCommonId, sourceAction: "link" },
    dbConfig
  );

  await updateOperation(
    dbConfig,
    CommonFeedSubcollection(targetCommonId).doc(linkedFeedObject.id),
    {
      "data.lastMessage": feedObject.data.lastMessage,
    }
  );

  await Promise.all([
    createStreamSystemMessage(
      {
        user,
        discussion,
        sourceCommon,
        targetCommon,
        sourceFeedObjectId: feedObject.id,
        targetFeedObjectId: linkedFeedObject.id,
      },
      dbConfig
    ),
    createTargetHomeSystemMessage(
      {
        user,
        discussion,
        sourceCommon,
        targetCommon,
        sourceFeedObjectId: feedObject.id,
        targetFeedObjectId: linkedFeedObject.id,
      },
      dbConfig
    ),
  ]);

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_LINKED,
      objectIds: [
        sourceCommonId,
        feedObject.id,
        targetCommonId,
        linkedFeedObject.id,
      ],
      userId,
    },
    dbConfig
  );
}

async function createStreamSystemMessage(
  {
    user,
    discussion,
    sourceCommon,
    targetCommon,
    sourceFeedObjectId,
    targetFeedObjectId,
  }: {
    user: User;
    discussion: Discussion;
    sourceCommon: Common;
    targetCommon: Common;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
  },
  dbConfig: DbOperationConfig
) {
  const userName =
    user?.displayName ??
    `${user?.firstName} ${user?.lastName}` ??
    user?.email ??
    user?.phoneNumber ??
    "User";

  const text = [
    {
      type: "paragraph",
      children: [
        {
          text: `This stream was linked into ${targetCommon.name} by `,
        },
        {
          type: "mention",
          displayName: userName,
          userId: user.uid,
          children: [{ text: "" }],
        },
      ],
    },
  ];
  await discussionMessageDb.addDiscussionMessage(
    {
      commonId: discussion.commonId,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: [user.uid],
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.StreamLinkedInternal,
      systemMessageData: {
        type: "discussion",
        userId: user.uid,
        sourceCommonId: sourceCommon.id,
        targetCommonId: targetCommon.id,
        sourceFeedObjectId,
        targetFeedObjectId,
      },
      id: v4(),
      hasUncheckedItems: false,
    },
    dbConfig
  );
}

async function createTargetHomeSystemMessage(
  {
    user,
    discussion,
    sourceCommon,
    targetCommon,
    sourceFeedObjectId,
    targetFeedObjectId,
  }: {
    user: User;
    discussion: Discussion;
    sourceCommon: Common;
    targetCommon: Common;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
  },
  dbConfig: DbOperationConfig
) {
  const generalDiscussionSnap = await discussionCollection
    .where("commonId", "==", targetCommon.id)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussionSnap.empty) {
    const generalDiscussion = generalDiscussionSnap.docs[0].data();

    const userName =
      user?.displayName ??
      `${user?.firstName} ${user?.lastName}` ??
      user?.email ??
      user?.phoneNumber ??
      "User";

    const text = [
      {
        type: "paragraph",
        children: [
          {
            text: `${discussion.title} was linked here by `,
          },
          {
            type: "mention",
            displayName: userName,
            userId: user.uid,
            children: [{ text: "" }],
          },
        ],
      },
    ];

    await discussionMessageDb.addDiscussionMessage(
      {
        commonId: sourceCommon.id,
        discussionId: generalDiscussion.id,
        ownerName: "System",
        ownerAvatar: "",
        text: JSON.stringify(text),
        mentions: [user.uid],
        ownerType: DiscussionMessageOwnerType.System,
        systemMessageType: SystemDiscussionMessageType.StreamLinkedTarget,
        systemMessageData: {
          type: "discussion",
          userId: user.uid,
          sourceCommonId: sourceCommon.id,
          targetCommonId: targetCommon.id,
          feedItemDataId: discussion.id,
          sourceFeedObjectId,
          targetFeedObjectId,
        },
        id: v4(),
        hasUncheckedItems: false,
      },
      dbConfig
    );
  }
}
