import { commonRouter } from "../util";
import {
  paymeRouter,
  payOutDocsRouter,
  bankAccountDetailsRouter,
} from "./routers";
import * as crons from "./crons";
import { ExpressAppConfig } from "../shared/interfaces";

const payments = commonRouter();

payments.use("/payme", paymeRouter);
payments.use("/payout-docs", payOutDocsRouter);
payments.use("/bank-account-details", bankAccountDetailsRouter);

export const paymentsAppConfig: ExpressAppConfig = {
  unauthenticatedRoutes: [
    "/payme/payin/update-buyer-token-status",
    "/payme/payin/update-payment-status",
    "/payme/listener",
  ],
  router: payments,
};

export const paymentsCrons = crons;
