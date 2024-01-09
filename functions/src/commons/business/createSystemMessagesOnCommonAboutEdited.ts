import { v4 } from "uuid";
import { discussionMessageDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import {
  DiscussionMessageOwnerType,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util";
import { commonsDb } from "../db/common";

export const createSystemMessagesOnCommonAboutEdited = async (
  commonId: string,
  userId: string
) => {
  const common = await commonsDb.get(commonId, true);

  const discussion = (
    await discussionCollection
      .where("commonId", "==", common.id)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
      .get()
  ).docs[0].data();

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
        { text: ` edited this ${commonType}'s info: ` },
        { text: `${getCommonLink(commonId)}/about` },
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
    systemMessageType: SystemDiscussionMessageType.CommonEdited,
    systemMessageData: {
      commonId,
      commonType,
      userId: user.uid,
    },
    id: v4(),
    hasUncheckedItems: false,
  });
};
