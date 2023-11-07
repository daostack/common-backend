import { onDocumentDeleted } from "firebase-functions/v2/firestore";

import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";

import { DiscussionMessage } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { createEvent, runTriggerMiddlewares } from "../../util";
import { decrementFeedObjectCountForUsersOnDelete } from "../../commons/business/decrementFeedObjectCountForUsersOnDelete";
import { decrementStreamCountForUsersOnMessageDeleted } from "../../commons/business/decrementStreamCountForUsersOnMessageDeleted";
import { v5 } from "uuid";
import {
  completeEventLease,
  processEventWithLease,
} from "../../event/utils/processWithLease";
import { db } from "../../settings";

export const watchForDeletedMessages = onDocumentDeleted(
  {
    document: `/${COLLECTIONS.DiscussionMessage}/{id}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      const discussionMessage = event.data.data() as DiscussionMessage;
      const deleteEvent = await createEvent({
        id: v5("DISCUSSION_MESSAGE_DELETED", event.id),
        type: EVENT_TYPES.DISCUSSION_MESSAGE_DELETED,
        objectId: event.data.id,
      });
      const eventRef = db.collection(COLLECTIONS.Events).doc(deleteEvent.id);
      await processEventWithLease(eventRef);
      try {
        await Promise.all([
          countDiscussionMessages(discussionMessage, -1),
          decrementFeedObjectCountForUsersOnDelete(discussionMessage),
          decrementStreamCountForUsersOnMessageDeleted(discussionMessage),
        ]);
        await completeEventLease(eventRef, "success");
      } catch (error) {
        await completeEventLease(eventRef, "error");
      }
    })
);
