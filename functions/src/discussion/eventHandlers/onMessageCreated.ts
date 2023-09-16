import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { setFollowForMentionedUsers } from "../business/discussionMessage/setFollowForMentionedUsers";
import { incrementFeedObjectCountForUsers } from "../../commons/business/incrementFeedObjectCountForUser";
import { discussionMessageDb } from "../db";

export const onMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.MESSAGE_CREATED }
) => {
  if (!event.objectId) return;
  const discussionMessage = await discussionMessageDb.getDiscussionMessage(
    event.objectId,
    false
  );
  if (!discussionMessage) return;

  await countDiscussionMessages(discussionMessage, +1);
  await incrementFeedObjectCountForUsers(discussionMessage.id);
  await setFollowForMentionedUsers(discussionMessage);
};
