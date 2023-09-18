import { authenticate, commonRouter } from "../util";

import { getReportsArchive } from "./controllers/getReportsArchive";
import { ExpressAppConfig } from "../shared/interfaces";

const reportsRouter = commonRouter();

// Authenticated routes
reportsRouter.use(authenticate);
reportsRouter.get("/", getReportsArchive);

export const reportsAppConfig: ExpressAppConfig = {
  router: reportsRouter,
};
