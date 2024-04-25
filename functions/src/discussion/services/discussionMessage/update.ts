import { Timestamp } from "firebase-admin/firestore";
import { isNil } from "lodash";
import { isCommonMember } from "../../../commons/business";
import { UpdateDiscussionMessage } from "../../../shared/schemas";
import { discussionDb, discussionMessageDb } from "../../db";
import { discussionMessageCollection } from "../../db/discussionMessage";
import { updateDiscussionMessageNotification } from "../../../notification/business/updateDiscussionMessageNotification";
import { commonFeedObjectUserUniqueDb } from "../../../commons/db/CommonFeedObjectUserUnique";
import { commonFeedDb } from "../../../commons/db/commonFeed";

export const updateDiscussionMessageService = async (
  payload: UpdateDiscussionMessage,
  discussionId: string,
  commonId: string,
  userId: string
) => {
  const discussion = await discussionDb.getDiscussion(discussionId, true);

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

  const commonIds = [discussion.commonId, ...discussion.linkedCommonIds];
  await Promise.all(
    commonIds.map(async (commonId) => {
      const feedObject = await commonFeedDb.get(
        { commonId, id: discussionId },
        false
      );
      if (!feedObject) return;
      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        feedObject.id,
        userId,
        commonId,
        false
      );
      if (!feedObjectUserUnique || !feedObjectUserUnique.hasUnseenMention) {
        return;
      }
      await commonFeedObjectUserUniqueDb.update(
        commonId,
        feedObjectUserUnique.id,
        {
          hasUnseenMention: false,
        }
      );
    })
  );
};
