import { discussionMessageDb } from "../../db";
import { userDb } from "../../../users/db";
import { CreateDiscussionMessage } from "../../../shared/schemas";
import { isCommonMember } from "../../../commons/business";
import { v4 } from "uuid";
import { DiscussionMessageOwnerType } from "../../../shared/interfaces";

export const createDiscussionMessageService = async (
  payload: CreateDiscussionMessage
) => {
  const user = await userDb.get(payload.ownerId, true);

  await Promise.all(
    payload.mentions.map(async (uid) =>
      isCommonMember(payload.commonId, uid, true)
    )
  );

  const discussionMessage = await discussionMessageDb.addDiscussionMessage({
    text: payload.text ?? "",
    commonId: payload.commonId,
    discussionId: payload.discussionId,
    images: payload.images,
    parentId: payload.parentId,
    hasUncheckedItems: payload.hasUncheckedItems,
    tags: payload.tags,
    ownerAvatar: user.photoURL,
    ownerName: `${user.firstName} ${user.lastName}`,
    mentions: payload.mentions,
    files: payload.files,
    ownerType: DiscussionMessageOwnerType.User,
    ownerId: user.uid,
    id: payload.id || v4(),
    linkPreviews: payload.linkPreviews,
  });

  return discussionMessage;
};
