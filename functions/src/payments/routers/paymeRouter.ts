import { authenticate, commonRouter } from "../../util";
import { paymeListener } from "../controllers/payme/payOut/paymeListener";

import { createBuyerTokenPage } from "../controllers/payme/payIn/createBuyerTokenPage";
import { updateBuyerTokenStatus } from "../controllers/payme/payIn/updateBuyerTokenStatus";
import { updatePaymentStatus } from "../controllers/payme/payIn/updatePaymentStatus";

export const paymeRouter = commonRouter();

const paymePayInRouter = commonRouter();
// Unauthenticated payin routes
paymePayInRouter.get("/update-buyer-token-status", updateBuyerTokenStatus);
paymePayInRouter.get("/update-payment-status", updatePaymentStatus);

// Authenticated payin routes
paymePayInRouter.use(authenticate);
paymePayInRouter.post("/create-buyer-token-page", createBuyerTokenPage);

paymeRouter.use("/payin", paymePayInRouter);
paymeRouter.post("/listener", paymeListener);
