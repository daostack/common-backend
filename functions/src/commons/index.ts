import { commonRouter } from "../util";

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
  linkStream,
} from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

const commonsRouter = commonRouter();

commonsRouter.post(
  "/mark-feed-object-seen-for-user",
  markFeedObjectSeenForUser
);

commonsRouter.post(
  "/mark-feed-object-unseen-for-user",
  markFeedObjectUnseenForUser
);

commonsRouter.post("/create", create);

commonsRouter.get("/:commonId/feed-items", getFeedItems);

commonsRouter.post("/subcommon/create", createSubcommon);

commonsRouter.post("/link-stream", linkStream);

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

export const commonsAppConfig: ExpressAppConfig = {
  unauthenticatedRoutes: ["/:commonId/feed-items"],
  router: commonsRouter,
};

export const commonsTriggers = triggers;
