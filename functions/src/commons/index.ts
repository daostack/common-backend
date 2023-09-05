import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { commonApp, commonRouter } from "../util";

import triggers from "./triggers";

import {
  create,
  createSubcommon,
  leave,
  update,
  search,
  deactivate,
  immediateContribution,
  setSupportersFlow,
  markFeedObjectSeenForUser,
  markFeedObjectUnseenForUser,
  acceptRules,
  getFeedItems,
  getPinnedFeedItems,
  follow,
  unfollow,
  mute,
} from "./controllers";

const commonsRouter = commonRouter();

commonsRouter.post(
  "/mark-feed-object-seen-for-user",
  markFeedObjectSeenForUser,
);

commonsRouter.post(
  "/mark-feed-object-unseen-for-user",
  markFeedObjectUnseenForUser,
);

commonsRouter.post("/create", create);

commonsRouter.get("/:commonId/feed-items", getFeedItems);

commonsRouter.post("/subcommon/create", createSubcommon);

commonsRouter.post("/update", update);

commonsRouter.post("/follow", follow);

commonsRouter.post("/unfollow", unfollow);

commonsRouter.post("/mute", mute);

commonsRouter.get("/search", search);

commonsRouter.post("/deactivate", deactivate);

commonsRouter.post("/immediate-contribution", immediateContribution);

commonsRouter.post("/leave", leave);

commonsRouter.post("/set-supporters-flow", setSupportersFlow);

commonsRouter.post("/accept-rules", acceptRules);

commonsRouter.get("/:commonId/pinned-feed-items", getPinnedFeedItems);

export const commonsApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(
    commonApp(commonsRouter, { unauthenticatedRoutes: ["/:commonId/feed-items"] })
  );

export const commonsTriggers = triggers;
