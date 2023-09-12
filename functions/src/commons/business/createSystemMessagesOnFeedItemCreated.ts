import { v4 } from "uuid";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import {
  DiscussionMessageOwnerType,
  FeedObjectTypes,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import { proposalsDb } from "../../proposals/db/proposals";
import { governanceDb } from "../../governance/db";

export const createSystemMessagesOnFeedItemCreated = async (
  commonId: string,
  feedItemId: string,
) => {
  const feedItem = await commonFeedDb.getByObjectId(feedItemId, commonId, true);

  if (
    feedItem.data.type !== FeedObjectTypes.Discussion &&
    feedItem.data.type !== FeedObjectTypes.Proposal &&
    feedItem.data.type !== FeedObjectTypes.Project
  ) {
    return;
  }

  const common = await commonsDb.get(commonId, true);
  const governance = await governanceDb.get(
    { commonId: common.id, governanceId: common.governanceId as string },
    true,
  );

  if (
    feedItem.circleVisibility.length > 0 &&
    !feedItem.circleVisibility.find(
      (circle) => circle === governance.circles[0]?.id,
    )
  ) {
    return;
  }

  // Don't create feed item created messages for project creation
  if (feedItem.data.type === FeedObjectTypes.Project) {
    return;
  }

  let title;

  if (feedItem.data.type === FeedObjectTypes.Discussion) {
    const discussion = await discussionDb.getDiscussion(feedItem.data.id, true);
    title = discussion.title;
  }

  if (feedItem.data.type === FeedObjectTypes.Proposal) {
    const proposal = await proposalsDb.get(feedItem.data.id, true);
    title = proposal.data.args.title;
  }

  if (!title) {
    throw new Error(`Title not found for feed item ${feedItem.id}`);
  }

  const generalDiscussion = await discussionCollection
    .where("commonId", "==", common.id)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussion.empty) {
    const discussion = generalDiscussion.docs[0].data();

    const user = await userDb.get(feedItem.userId, true);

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
            type: "mention",
            displayName: userName,
            userId: user.uid,
            children: [{ text: "" }],
          },
          { text: ` created the ${feedItem.data.type.toLowerCase()} ${title}` },
        ],
      },
    ];

    await discussionMessageDb.addDiscussionMessage({
      commonId: common.id,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: [user.uid],
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.FeedItemCreated,
      systemMessageData: {
        commonId,
        userId: user.uid,
        feedItemId: feedItem.id,
        feedItemType: feedItem.data.type,
        feedItemDataId: feedItem.data.id,
      },
      id: v4(),
    });
  }
};
