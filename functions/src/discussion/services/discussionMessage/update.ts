import { Timestamp } from "firebase-admin/firestore";
import { isNil } from "lodash";
import { isCommonMember } from "../../../commons/business";
import { UpdateDiscussionMessage } from "../../../shared/schemas";
import { discussionDb, discussionMessageDb } from "../../db";
import { discussionMessageCollection } from "../../db/discussionMessage";
import { updateDiscussionMessageNotification } from "../../../notification/business/updateDiscussionMessageNotification";

export const updateDiscussionMessageService = async (
  payload: UpdateDiscussionMessage,
  discussionId: string,
  commonId: string
) => {
  if (!isNil(payload?.mentions))
    await Promise.all(
      payload.mentions.map(async (uid) => isCommonMember(commonId, uid, true))
    );

  await discussionMessageDb.updateDiscussionMessage(
    payload.discussionMessageId,
    {
      text: payload.text,
      tags: payload.tags,
      hasUncheckedItems: payload.hasUncheckedItems,
      ...(!isNil(payload?.parentId) && { parentId: payload.parentId }),
      ...(!isNil(payload?.mentions) && { mentions: payload.mentions }),
      ...(!isNil(payload?.images) && { images: payload.images }),
      ...(!isNil(payload?.files) && { files: payload.files }),
      editedAt: Timestamp.now(),
    }
  );

  const lastMessage = (
    await discussionMessageCollection
      .where("discussionId", "==", discussionId)
      .orderBy("createdAt", "desc")
      .limit(1)
      .get()
  ).docs[0]?.data();
  if (lastMessage.id === payload.discussionMessageId) {
    await discussionDb.updateDiscussion(discussionId, {
      lastMessage: Timestamp.fromDate(new Date()),
    });
  }

  await updateDiscussionMessageNotification(payload.discussionMessageId);
};
