import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";

import { getReportsArchive } from "./controllers/getReportsArchive";

const reportsRouter = commonRouter();

reportsRouter.get("/", getReportsArchive);

export const reportsApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS, memory: "1GB" })
  .https.onRequest(commonApp(reportsRouter));
