import { firestore } from "firebase-admin";
import WriteResult = firestore.WriteResult;

import { discussionDb } from "../database";
import { CommonError } from "../../util/errors";
import { validate } from "../../util/validate";
import { updateDiscussionDataValidationSchema } from "../../shared/schemas/updateDiscussionDataValidationSchema";
import { UpdateDiscussionPayload } from "../../shared/types/UpdateDiscussionPayload";

export const updateDiscussion = async (
  payload: UpdateDiscussionPayload
): Promise<WriteResult> => {
  await validate<UpdateDiscussionPayload>(
    payload,
    updateDiscussionDataValidationSchema
  );

  const { discussionId, messageOwner, userId } = payload;

  if (messageOwner !== userId) {
    throw new CommonError("You cannot update this discussion");
  }

  return discussionDb.updateLastMessage(discussionId);
};
