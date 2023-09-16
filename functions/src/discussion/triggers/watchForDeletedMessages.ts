import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";

import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";

import { DiscussionMessage } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { createEvent, runTriggerMiddlewares } from "../../util";
import { decrementFeedObjectCountForUsersOnDelete } from "../../commons/business/decrementFeedObjectCountForUsersOnDelete";
import { decrementStreamCountForUsersOnMessageDeleted } from "../../commons/business/decrementStreamCountForUsersOnMessageDeleted";
import { v5 } from "uuid";

export const watchForDeletedMessages = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete((snap, ctx) =>
    runTriggerMiddlewares(async () => {
      const discussionMessage = snap.data() as DiscussionMessage;
      await createEvent({
        id: v5(ctx.eventId, "DISCUSSION_MESSAGE_DELETED"),
        type: EVENT_TYPES.DISCUSSION_MESSAGE_DELETED,
        objectId: snap.id,
      });
      await Promise.all([
        countDiscussionMessages(discussionMessage, -1),
        decrementFeedObjectCountForUsersOnDelete(discussionMessage),
        decrementStreamCountForUsersOnMessageDeleted(discussionMessage),
      ]);
    })
  );
