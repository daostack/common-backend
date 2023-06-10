import { Timestamp } from "firebase-admin/firestore";
import { ArgumentError } from "../../../util/errors";
import { discussionDb } from "../../db";

export const updateLastMessage = async (discussionId: string) => {
  if (!discussionId) throw new ArgumentError("discussionId", discussionId);

  return await discussionDb.updateDiscussion(discussionId, {
    lastMessage: Timestamp.now(),
  });
};
