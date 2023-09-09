import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS, env } from "../shared/configs";

import {
  create,
  updateRules,
  update,
  addCommonMembersToProject,
  updateCircleName,
} from "./controllers";

export const governanceRouter = commonRouter();

governanceRouter.post("/create", create);

governanceRouter.post("/updateRules", updateRules);

governanceRouter.post("/update", update);

governanceRouter.post("/addCommonMembersToProject", addCommonMembersToProject);

governanceRouter.put("/circle-name", updateCircleName);

export const governanceApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(governanceRouter));
