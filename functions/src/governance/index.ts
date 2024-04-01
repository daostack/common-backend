import { authenticate, commonRouter } from "../util";
import {
  create,
  updateRules,
  update,
  updateCircleName,
  updateCircles,
  previewCirclesUpdate,
} from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

export const governanceRouter = commonRouter();

// Authenticated routes

governanceRouter.use(authenticate);

governanceRouter.post("/create", create);

governanceRouter.post("/updateRules", updateRules);

governanceRouter.post("/update", update);

governanceRouter.post("/update-circles", updateCircles);

governanceRouter.post("/preview-circles-update", previewCirclesUpdate);

governanceRouter.put("/circle-name", updateCircleName);

export const governanceAppConfig: ExpressAppConfig = {
  router: governanceRouter,
};
