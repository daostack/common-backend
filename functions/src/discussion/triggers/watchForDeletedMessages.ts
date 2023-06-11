import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS } from "../../shared/configs";

import { COLLECTIONS } from "../../shared/enums";

import { DiscussionMessage } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { runTriggerMiddlewares } from "../../util";
import { decrementFeedObjectCountForUsersOnDelete } from "../../commons/business/decrementFeedObjectCountForUsersOnDelete";

export const watchForDeletedMessages = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete(async (snap) =>
    runTriggerMiddlewares(async () => {
      const discussionMessage = snap.data() as DiscussionMessage;
      await Promise.all([
        countDiscussionMessages(discussionMessage, -1),
        decrementFeedObjectCountForUsersOnDelete(discussionMessage),
      ]);
    })
  );
