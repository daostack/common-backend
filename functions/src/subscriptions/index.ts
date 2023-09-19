import { authenticate, commonRouter } from "../util";
import { cancel, update } from "./controllers";
import { ExpressAppConfig } from "../shared/interfaces";

const router = commonRouter();

// Authenticated routes
router.use(authenticate);

router.post("/cancel", cancel);

router.post("/update", update);

export const subscriptionsAppConfig: ExpressAppConfig = {
  router,
};
