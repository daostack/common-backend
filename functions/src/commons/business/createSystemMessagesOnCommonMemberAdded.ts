import { v4 } from "uuid";
import { discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import {
  DiscussionMessageOwnerType,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { commonsDb } from "../db/common";

export const createSystemMessagesOnCommonMemberAdded = async (
  commonId: string,
  userId: string
) => {
  const common = await commonsDb.get(commonId, true);
  const generalDiscussion = await discussionCollection
    .where("commonId", "==", common.id)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussion.empty) {
    const discussion = generalDiscussion.docs[0].data();

    const commonType = common?.directParent?.commonId ? "space" : "common";

    const user = await userDb.get(userId, true);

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
          { text: ` joined this ${commonType}` },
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
      systemMessageType: SystemDiscussionMessageType.CommonMemberAdded,
      systemMessageData: {
        commonId,
        userId: user.uid,
        commonType,
      },
      id: v4(),
      hasUncheckedItems: false,
    });
  }
};
