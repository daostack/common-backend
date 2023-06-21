import { v4 } from "uuid";
import { discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import { DiscussionMessageOwnerType, SystemDiscussionMessageType } from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { commonsDb } from "../db/common";

export const createSystemMessagesOnCommonCreated = async (commonId: string) => {
  const common = await commonsDb.get(commonId, true);

  const discussion = (
    await discussionCollection
      .where("commonId", "==", common.id)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
      .get()
  ).docs[0].data();

  const commonType = common?.directParent?.commonId ? "space" : "common";

  const user = await userDb.get(common.founderId, true);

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
        { text: ` created this ${commonType}` },
      ],
    },
  ];

  await discussionMessageDb.addDiscussionMessage({
    commonId: common.id,
    discussionId: discussion.id,
    isSystemMessage: true,
    ownerName: "System",
    ownerAvatar: "",
    text: JSON.stringify(text),
    mentions: [user.uid],
    ownerType: DiscussionMessageOwnerType.System,
    systemMessageType: SystemDiscussionMessageType.CommonCreated,
    systemMessageData: {
      commonId,
      commonType,
      userId: user.uid,
    },
    id: v4(),
  });

  if (common?.directParent?.commonId) {
    const parentCommon = await commonsDb.get(
      common.directParent.commonId,
      true
    );
    const parentGeneralDiscussion = await discussionCollection
      .where("commonId", "==", parentCommon.id)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
      .get();

    if (!parentGeneralDiscussion.empty) {
      const parentText = [
        {
          type: "paragraph",
          children: [
            {
              type: "mention",
              displayName: userName,
              userId: user.uid,
              children: [{ text: "" }],
            },
            { text: ` created the space ${common.name}` },
          ],
        },
      ];

      await discussionMessageDb.addDiscussionMessage({
        commonId: parentCommon.id,
        discussionId: parentGeneralDiscussion.docs[0].id,
        isSystemMessage: true,
        ownerName: "System",
        ownerAvatar: "",
        text: JSON.stringify(parentText),
        mentions: [user.uid],
        ownerType: DiscussionMessageOwnerType.System,
        systemMessageType: SystemDiscussionMessageType.CommonCreated,
        systemMessageData: {
          commonId,
          commonType,
          userId: user.uid,
        },
        id: v4(),
      });
    }
  }
};
