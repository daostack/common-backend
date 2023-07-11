import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { Discussion } from "../../shared/interfaces";

import { COLLECTIONS } from "../../shared/enums";

import { countDiscussions } from "../business/discussion/countDiscussions";
import { runTriggerMiddlewares } from "../../util";

export const onDiscussionCreated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Discussion}/{id}`)
  .onCreate((discussionSnap) =>
    runTriggerMiddlewares(async () => {
      const discussion = discussionSnap.data() as Discussion;
      await countDiscussions(discussion.commonId, +1);
    })
  );
