import { authenticate, commonRouter } from "../util";

import triggers from "./triggers";

import {
  create,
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
  setupNotionIntegration,
  removeNotionIntegration,
  moveStream,
  getCommonNotionSyncProgress,
} from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";
import { unlinkStream } from "./controllers/unlinkStream";
import { markCommonSeenForUser } from "./controllers/markCommonSeenForUser";
import { markCommonUnseenForUser } from "./controllers/markCommonUnseenForUser";

const commonsRouter = commonRouter();

// Unauthenticated routes
commonsRouter.get("/:commonId/pinned-feed-items", getPinnedFeedItems);
commonsRouter.get("/:commonId/feed-items", getFeedItems);

// Authenticated routes
commonsRouter.use(authenticate);

commonsRouter.post("/mark-seen-for-user", markCommonSeenForUser);
commonsRouter.post("/mark-unseen-for-user", markCommonUnseenForUser);

commonsRouter.post(
  "/mark-feed-object-seen-for-user",
  markFeedObjectSeenForUser
);

commonsRouter.post(
  "/mark-feed-object-unseen-for-user",
  markFeedObjectUnseenForUser
);

commonsRouter.post("/create", create);

commonsRouter.post("/link-stream", linkStream);

commonsRouter.post("/unlink-stream", unlinkStream);

commonsRouter.post("/move-stream", moveStream);

commonsRouter.post("/notion/setup", setupNotionIntegration);

commonsRouter.post("/notion/:commonId/progress", getCommonNotionSyncProgress);

commonsRouter.post("/notion/remove", removeNotionIntegration);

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

export const commonsAppConfig: ExpressAppConfig = {
  router: commonsRouter,
};

export const commonsTriggers = triggers;
