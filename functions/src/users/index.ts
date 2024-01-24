import {
  createUser,
  updateUser,
  markAsDeleted,
  followFeedItem,
  getInbox,
  setFCMToken,
  getRefreshToken,
} from "./controllers";
import { refreshGoogleAccessToken } from "./controllers/refreshGoogleAccessToken";
import { ExpressAppConfig } from "../shared/interfaces";
import { authenticate, commonRouter } from "../util";
import { getCustomToken } from "./controllers/getCustomToken";
import { refreshCustomToken } from "./controllers/refreshCustomToken";

const usersRouter = commonRouter();

// Unauthenticated routes
usersRouter.post("/auth/google/refresh", refreshGoogleAccessToken);
usersRouter.post("/auth/custom-token/refresh", refreshCustomToken);
usersRouter.post("/create", createUser);

// Authenticated routes
usersRouter.use(authenticate);
usersRouter.post("/auth/custom-token", getCustomToken);
usersRouter.post("/auth/google/set-fcm-token", setFCMToken);
usersRouter.post("/auth/google/get-refresh-token", getRefreshToken);
usersRouter.post("/follow-feed-item", followFeedItem);
usersRouter.put("/update", updateUser);
usersRouter.put("/delete", markAsDeleted);
usersRouter.get("/inbox", getInbox);

export const usersAppConfig: ExpressAppConfig = {
  router: usersRouter,
};
