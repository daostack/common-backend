import { commonsDb } from "../../commons/db/common";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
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
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    if (!discussion) return;
    const common = await commonsDb.get(discussion.commonId, false, dbConfig);
    if (!common?.notion) return;
    await syncDiscussionToNotion({ discussion, common }, dbConfig);
  });
};
