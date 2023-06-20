import { EVENT_TYPES } from "../../shared/enums";
import { onDiscussionDeleted as handleDiscussionDeleted } from "../business/discussion/onDiscussionDeleted";
import { IEvent } from "../../shared/interfaces";
import { discussionDb } from "../db";

export const onDiscussionDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.DISCUSSION_DELETED }
) => {
  if (!event.objectId) return;
  const discussion = await discussionDb.unsafe_getDiscussion(
    event.objectId,
    false
  );
  if (!discussion) return;

  await handleDiscussionDeleted(discussion);
};
