import { commonRouter } from "../util";

import { getReportsArchive } from "./controllers/getReportsArchive";
import { ExpressAppConfig } from "../shared/interfaces";

const reportsRouter = commonRouter();

reportsRouter.get("/", getReportsArchive);

export const reportsAppConfig: ExpressAppConfig = {
  router: reportsRouter,
};
