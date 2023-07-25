import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";

import {
  createUser,
  updateUser,
  markAsDeleted,
  followFeedItem,
  getInbox,
  setToken,
} from "./controllers";
import { refreshGoogleAccessToken } from "./controllers/refreshGoogleAccessToken";

const usersRouter = commonRouter();

usersRouter.post("/auth/google/refresh", refreshGoogleAccessToken);
usersRouter.post("/create", createUser);
usersRouter.post("/follow-feed-item", followFeedItem);
usersRouter.put("/update", updateUser);
usersRouter.put("/delete", markAsDeleted);
usersRouter.post("/token", setToken);
usersRouter.get("/inbox", getInbox);

export const usersApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(
    commonApp(usersRouter, {
      unauthenticatedRoutes: ["/create", "/auth/google/refresh"],
    })
  );
