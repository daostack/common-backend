import { commonsDb } from "../../commons/db/common";
import { governanceDb } from "../../governance/db";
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
    const [common, governance] = await Promise.all([
      commonsDb.get(discussion.commonId, false, dbConfig),
      governanceDb.get({ commonId: discussion.commonId }, false),
    ]);
    if (!common?.notion || !governance) return;
    const firstCircleId = Object.values(governance.circles)[0]?.id;
    const discussionVisibility =
      discussion.circleVisibilityByCommon?.[common.id] || [];
    if (
      discussionVisibility.length > 0 &&
      !discussionVisibility.includes(firstCircleId)
    ) {
      return;
    }
    await syncDiscussionToNotion({ discussion, common }, dbConfig);
  });
};
