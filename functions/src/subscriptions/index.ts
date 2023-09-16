import { commonRouter } from "../util";
import { cancel, update } from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

const router = commonRouter();

router.post("/cancel", cancel);

router.post("/update", update);

export const subscriptionsAppConfig: ExpressAppConfig = {
  router,
};
