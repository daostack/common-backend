import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";

import { COLLECTIONS } from "../../shared/enums";

import { DiscussionMessage } from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { runTriggerMiddlewares } from "../../util";
import { decrementFeedObjectCountForUsersOnDelete } from "../../commons/business/decrementFeedObjectCountForUsersOnDelete";
import { decrementStreamCountForUsersOnMessageDeleted } from "../../commons/business/decrementStreamCountForUsersOnMessageDeleted";

export const watchForDeletedMessages = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete((snap) =>
    runTriggerMiddlewares(async () => {
      const discussionMessage = snap.data() as DiscussionMessage;
      await Promise.all([
        countDiscussionMessages(discussionMessage, -1),
        decrementFeedObjectCountForUsersOnDelete(discussionMessage),
        decrementStreamCountForUsersOnMessageDeleted(discussionMessage),
      ]);
    })
  );
