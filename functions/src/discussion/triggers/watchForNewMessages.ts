import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";
import { createEvent } from "../../util/db";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
} from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { setFollowForMentionedUsers } from "../business/discussionMessage/setFollowForMentionedUsers";
import { incrementFeedObjectCountForUsers } from "../../commons/business/incrementFeedObjectCountForUser";
import { runTriggerMiddlewares } from "../../util";
import { discussionDb } from "../db";

export const watchForNewMessages = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate((snap) =>
    runTriggerMiddlewares(async () => {
      const discussionMessage = snap.data() as DiscussionMessage;
      await discussionDb.updateDiscussion(discussionMessage.discussionId, {
        lastMessage: discussionMessage.createdAt,
      });
      await countDiscussionMessages(discussionMessage, +1);
      await incrementFeedObjectCountForUsers(discussionMessage.id);
      await setFollowForMentionedUsers(discussionMessage);
      await createEvent({
        userId:
          discussionMessage.ownerType === DiscussionMessageOwnerType.User
            ? discussionMessage.ownerId
            : undefined,
        objectId: snap.id,
        type: EVENT_TYPES.MESSAGE_CREATED,
      });
    })
  );
