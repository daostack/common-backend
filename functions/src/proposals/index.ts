import * as functions from "firebase-functions";

import { RUNTIME_OPTIONS, env } from "../shared/configs";
import {
  create as createVote,
  update as updateVote,
} from "./controllers/votes";
import { create as createProposal } from "./controllers/proposals";
import { retract as retractProposal } from "./controllers/proposals/retract";
import { deleteProposal } from "./controllers/proposals/delete";
import { getAllEligibleVotersForProposal } from "./controllers/votes/getAllEligibleVotersForProposal";
import { completeInvitation } from "./controllers/completeInvitation";
import { commonApp, commonRouter } from "../util";

import * as triggers from "./triggers";
import * as crons from "./crons";
import { action } from "./controllers/proposals/action";
import { editProposalArgs } from "./controllers/proposals/edit";

const proposalsRouter = commonRouter();

proposalsRouter.post("/vote", createVote);
proposalsRouter.patch("/vote", updateVote);

proposalsRouter.delete("/:proposalId", deleteProposal);
proposalsRouter.post("/create", createProposal);
proposalsRouter.patch("/edit-args", editProposalArgs);
proposalsRouter.post("/retract", retractProposal);

proposalsRouter.post("/invitation/complete", completeInvitation);

proposalsRouter.post("/action", action);

proposalsRouter.get(
  "/get-all-eligible-proposal-voters/:proposalId",
  getAllEligibleVotersForProposal
);

export const proposalsApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(proposalsRouter));

export const proposalsTriggers = triggers;
export const proposalsCrons = crons;
