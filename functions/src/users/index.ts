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
import { commonRouter } from "../util";

const usersRouter = commonRouter();

usersRouter.post("/auth/google/refresh", refreshGoogleAccessToken);
usersRouter.post("/auth/google/set-fcm-token", setFCMToken);
usersRouter.post("/auth/google/get-refresh-token", getRefreshToken);
usersRouter.post("/create", createUser);
usersRouter.post("/follow-feed-item", followFeedItem);
usersRouter.put("/update", updateUser);
usersRouter.put("/delete", markAsDeleted);
usersRouter.get("/inbox", getInbox);

export const usersAppConfig: ExpressAppConfig = {
  unauthenticatedRoutes: ["/create", "/auth/google/refresh"],
  router: usersRouter,
};
