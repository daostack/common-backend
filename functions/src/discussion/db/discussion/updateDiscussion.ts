import { Timestamp } from "firebase-admin/firestore";
import { discussionCollection } from "./discussionCollection";
import { Discussion } from "../../../shared/interfaces";
import { NotFoundError } from "../../../util/errors";

type UpdateDiscussionPayload = Partial<
  Pick<
    Discussion,
    | "lastMessage"
    | "circleVisibilityByCommon"
    | "hiddenMessageCount"
    | "title"
    | "message"
    | "messageCount"
    | "notionByCommon"
  >
>;

export const updateDiscussion = async (
  discussionId: string,
  update: UpdateDiscussionPayload
) => {
  const discussionUpdated = {
    ...update,
    updatedAt: Timestamp.now(),
  };

  const discussionRef = discussionCollection.doc(discussionId);
  const discussionSnapshot = await discussionRef.get();
  const discussion = discussionSnapshot.data();

  if (!discussionSnapshot.exists || discussion?.isDeleted)
    throw new NotFoundError(discussionId, "discussion");

  await discussionRef.set(discussionUpdated, { merge: true });

  return discussionUpdated;
};
