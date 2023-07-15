import * as functions from "firebase-functions";

import { env, RUNTIME_OPTIONS } from "../shared/configs";
import { commonApp, commonRouter } from "../util";
import { ENVIRONMENTS } from "../shared/enums";
import { helper } from "./helper";
import { addCommonUsers } from "./addCommonUsers";

const metadataRouter = commonRouter();

metadataRouter.get("/app", (_req, res) => {
  res.status(200).send({
    currentVersion: env.metadata.app.currentVersion || "0.1", // Add really small version if something goes bad so the app does not lock out users
    oldestSupportedVersion: env.metadata.app.currentVersion || "0.1",
  });
});

metadataRouter.get("/headers", async (req, res) => {
  res.send(req.ipAddress);
});

if (
  env.environment === ENVIRONMENTS.DEV ||
  ENVIRONMENTS.LOCAL ||
  ENVIRONMENTS.STAGING
) {
  metadataRouter.post("/helper", helper);
  metadataRouter.post("/add-common-users", addCommonUsers);
}

export const metadataApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(
    commonApp(metadataRouter, {
      unauthenticatedRoutes: [
        "/app",
        "/headers",
        "/addJoinedAt",
        "/helper",
        "/add-common-users",
      ],
    })
  );
