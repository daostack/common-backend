import { EVENT_TYPES } from "../../../shared/enums";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  updateOperation,
} from "../../../util/db";
import { discussionCollection } from "./discussionCollection";

export const deleteDiscussion = async (
  discussionId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  await updateOperation(dbConfig, discussionCollection.doc(discussionId), {
    deletedAt: new Date(),
    updatedAt: new Date(),
    isDeleted: true,
  });
  await createEvent(
    {
      objectId: discussionId,
      type: EVENT_TYPES.DISCUSSION_DELETED,
    },
    dbConfig
  );
};
