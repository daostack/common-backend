import { authenticate, commonRouter } from "../../util";
import { addPayoutDocs } from "../controllers/payOutDocs/addPayoutDocs";
import { deletePayoutDocs } from "../controllers/payOutDocs/deletePayoutDocs";
import { trusteeDecisionPayoutDocs } from "../controllers/payOutDocs/trusteeDecisionPayoutDocs";

export const payOutDocsRouter = commonRouter();

payOutDocsRouter.use(authenticate);

payOutDocsRouter.post("/trustee-decision", trusteeDecisionPayoutDocs);

payOutDocsRouter.post("/add", addPayoutDocs);

payOutDocsRouter.delete("/delete", deletePayoutDocs);
