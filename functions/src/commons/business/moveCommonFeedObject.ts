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
import { commonFeedDb } from "../db/commonFeed";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { userDb } from "../../users/db";
import { v4 } from "uuid";
import { commonsDb } from "../db/common";
import { getUserDisplayName } from "../../util/user";
import { RichTextChild } from "../../discussion/business/discussionMessage/utils/textExtractor";

export async function moveDiscussionFeedObject(
  args: {
    feedObject: CommonFeedObject;
    sourceCommonId: string;
    targetCommonId: string;
    userId?: string;
    circleVisibility: string[];
  },
  dbConfig: DbOperationConfig
) {
  const {
    feedObject,
    targetCommonId,
    sourceCommonId,
    userId,
    circleVisibility,
  } = args;
  if (feedObject.data.type !== FeedObjectTypes.Discussion) {
    throw new ArgumentError("feedObject.data.type", feedObject.data.type);
  }

  const discussionId = feedObject.data.id;
  const [discussion, sourceCommon, targetCommon, user] = await Promise.all([
    discussionDb.getDiscussion(discussionId, true),
    commonsDb.get(sourceCommonId, true, dbConfig),
    commonsDb.get(targetCommonId, true, dbConfig),
    userId ? userDb.get(userId, true, dbConfig) : undefined,
  ]);
  if (discussion.linkedCommonIds.includes(targetCommonId)) {
    throw new CommonError(
      "The discussion is already linked to the target common"
    );
  }

  const newCircleVisibilityByCommon = {
    ...discussion.circleVisibilityByCommon,
    [targetCommonId]: circleVisibility,
  };
  delete newCircleVisibilityByCommon[sourceCommonId];

  const newNotionByCommon = {
    ...discussion.notionByCommon,
  } as unknown as Record<string, FieldValue>;
  delete newNotionByCommon[sourceCommonId];

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    circleVisibilityByCommon: newCircleVisibilityByCommon,
    notionByCommon: newNotionByCommon,
  });

  const newFeedItem = await createDiscussionCommonFeedObject(
    { discussion, overrideCommonId: targetCommonId, sourceAction: "move" },
    dbConfig
  );

  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    commonId: targetCommonId,
  });

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_MOVED,
      objectId: discussionId,
      userId,
    },
    dbConfig
  );

  await Promise.all([
    createStreamSystemMessage(
      {
        user,
        discussion,
        sourceCommon,
        targetCommon,
        sourceFeedObjectId: feedObject.id,
        targetFeedObjectId: newFeedItem.id,
      },
      dbConfig
    ),
    createSourceHomeSystemMessage(
      {
        user,
        discussion,
        sourceCommon,
        targetCommon,
        sourceFeedObjectId: feedObject.id,
        targetFeedObjectId: newFeedItem.id,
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
        targetFeedObjectId: newFeedItem.id,
      },
      dbConfig
    ),
  ]);

  await commonFeedDb.deleteDocument(
    CommonFeedSubcollection(sourceCommonId).doc(feedObject.id),
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
      objectIds: [sourceCommonId, feedObject.id],
      userId,
      data: {
        sourceAction: "move",
      },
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
    targetFeedObjectId,
    sourceFeedObjectId,
  }: {
    user?: User;
    discussion: Discussion;
    sourceCommon: Common;
    targetCommon: Common;
    targetFeedObjectId: string;
    sourceFeedObjectId: string;
  },
  dbConfig: DbOperationConfig
) {
  let text: RichTextChild[];
  if (user) {
    const userName = getUserDisplayName(user);
    text = [
      {
        type: "paragraph",
        children: [
          {
            text: `This stream was moved from ${sourceCommon.name} to ${targetCommon.name} by `,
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
  } else {
    text = [
      {
        type: "paragraph",
        children: [
          {
            text: `This stream was moved from ${sourceCommon.name} to ${targetCommon.name}`,
          },
        ],
      },
    ];
  }

  await discussionMessageDb.addDiscussionMessage(
    {
      commonId: discussion.commonId,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: user ? [user.uid] : [],
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.StreamMovedInternal,
      systemMessageData: {
        type: "discussion",
        userId: user?.uid,
        sourceCommonId: sourceCommon.id,
        targetCommonId: targetCommon.id,
        targetFeedObjectId,
        sourceFeedObjectId,
      },
      id: v4(),
      hasUncheckedItems: false,
    },
    dbConfig
  );
}

async function createSourceHomeSystemMessage(
  {
    user,
    discussion,
    sourceCommon,
    targetCommon,
    targetFeedObjectId,
    sourceFeedObjectId,
  }: {
    user?: User;
    discussion: Discussion;
    sourceCommon: Common;
    targetCommon: Common;
    targetFeedObjectId: string;
    sourceFeedObjectId: string;
  },
  dbConfig: DbOperationConfig
) {
  const generalDiscussionSnap = await discussionCollection
    .where("commonId", "==", sourceCommon.id)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussionSnap.empty) {
    const generalDiscussion = generalDiscussionSnap.docs[0].data();

    const userName = getUserDisplayName(user);
    let text: RichTextChild[];
    if (user) {
      text = [
        {
          type: "paragraph",
          children: [
            {
              text: `${discussion.title} was moved to ${targetCommon.name} by `,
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
    } else {
      text = [
        {
          type: "paragraph",
          children: [
            { text: `${discussion.title} was moved to ${targetCommon.name}` },
          ],
        },
      ];
    }

    await discussionMessageDb.addDiscussionMessage(
      {
        commonId: sourceCommon.id,
        discussionId: generalDiscussion.id,
        ownerName: "System",
        ownerAvatar: "",
        text: JSON.stringify(text),
        mentions: user ? [user.uid] : [],
        ownerType: DiscussionMessageOwnerType.System,
        systemMessageType: SystemDiscussionMessageType.StreamMovedSource,
        systemMessageData: {
          type: "discussion",
          userId: user?.uid,
          sourceCommonId: sourceCommon.id,
          targetCommonId: targetCommon.id,
          feedItemDataId: discussion.id,
          targetFeedObjectId,
          sourceFeedObjectId,
        },
        id: v4(),
        hasUncheckedItems: false,
      },
      dbConfig
    );
  }
}

async function createTargetHomeSystemMessage(
  {
    user,
    discussion,
    sourceCommon,
    targetCommon,
    targetFeedObjectId,
    sourceFeedObjectId,
  }: {
    user?: User;
    discussion: Discussion;
    sourceCommon: Common;
    targetCommon: Common;
    targetFeedObjectId: string;
    sourceFeedObjectId: string;
  },
  dbConfig: DbOperationConfig
) {
  const generalDiscussionSnap = await discussionCollection
    .where("commonId", "==", targetCommon.id)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussionSnap.empty) {
    const generalDiscussion = generalDiscussionSnap.docs[0].data();

    const userName = getUserDisplayName(user);

    let text: RichTextChild[];
    if (user) {
      text = [
        {
          type: "paragraph",
          children: [
            {
              text: `${discussion.title} was moved here from ${sourceCommon.name} by `,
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
    } else {
      text = [
        {
          type: "paragraph",
          children: [
            {
              text: `${discussion.title} was moved here from ${sourceCommon.name}`,
            },
          ],
        },
      ];
    }

    await discussionMessageDb.addDiscussionMessage(
      {
        commonId: sourceCommon.id,
        discussionId: generalDiscussion.id,
        ownerName: "System",
        ownerAvatar: "",
        text: JSON.stringify(text),
        mentions: user ? [user.uid] : [],
        ownerType: DiscussionMessageOwnerType.System,
        systemMessageType: SystemDiscussionMessageType.StreamMovedTarget,
        systemMessageData: {
          type: "discussion",
          userId: user?.uid,
          sourceCommonId: sourceCommon.id,
          targetCommonId: targetCommon.id,
          feedItemDataId: discussion.id,
          targetFeedObjectId,
          sourceFeedObjectId,
        },
        id: v4(),
        hasUncheckedItems: false,
      },
      dbConfig
    );
  }
}
