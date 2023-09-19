import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { countDiscussions } from "../business/discussion/countDiscussions";
import { discussionDb } from "../db";

export const onDiscussionCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.DISCUSSION_CREATED }
) => {
  if (!event.objectId) return;
  const discussion = await discussionDb.unsafe_getDiscussion(
    event.objectId,
    false
  );
  if (!discussion) return;

  await countDiscussions(discussion.commonId, +1);
};
