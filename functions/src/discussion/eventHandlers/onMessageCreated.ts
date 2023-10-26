import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { setFollowForMessageUsers } from "../business/discussionMessage/setFollowForMessageUsers";
import { incrementFeedObjectCountForUsers } from "../../commons/business/incrementFeedObjectCountForUser";
import { discussionDb, discussionMessageDb } from "../db";
import { DbOperationType, runManagerTransaction } from "../../util";

export const onMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.MESSAGE_CREATED }
) => {
  if (!event.objectId) return;
  const discussionMessage = await discussionMessageDb.getDiscussionMessage(
    event.objectId,
    false
  );
  if (!discussionMessage) return;
  await discussionDb.updateDiscussion(discussionMessage.discussionId, {
    lastMessage: discussionMessage.createdAt,
  });
  await countDiscussionMessages(discussionMessage, +1);
  await setFollowForMessageUsers(discussionMessage);

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await incrementFeedObjectCountForUsers(discussionMessage.id, dbConfig);
  });
};
