import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";
import { createEvent } from "../../util/db";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
} from "../../shared/interfaces";
import { runTriggerMiddlewares } from "../../util";
import { v5 } from "uuid";

export const watchForNewMessages = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate((snap, ctx) =>
    runTriggerMiddlewares(async () => {
      const discussionMessage = snap.data() as DiscussionMessage;
      await createEvent({
        id: v5(ctx.eventId, "DISCUSSION_MESSAGE_CREATED"),
        userId:
          discussionMessage.ownerType === DiscussionMessageOwnerType.User
            ? discussionMessage.ownerId
            : undefined,
        objectId: snap.id,
        type: EVENT_TYPES.MESSAGE_CREATED,
      });
    })
  );
