import {
  create as createVote,
  update as updateVote,
} from "./controllers/votes";
import { create as createProposal } from "./controllers/proposals";
import { retract as retractProposal } from "./controllers/proposals/retract";
import { deleteProposal } from "./controllers/proposals/delete";
import { getAllEligibleVotersForProposal } from "./controllers/votes/getAllEligibleVotersForProposal";
import { completeInvitation } from "./controllers/completeInvitation";
import { authenticate, commonRouter } from "../util";

import * as triggers from "./triggers";
import * as crons from "./crons";
import { action } from "./controllers/proposals/action";
import { editProposalArgs } from "./controllers/proposals/edit";
import { ExpressAppConfig } from "../shared/interfaces";

const proposalsRouter = commonRouter();

// Authenticated routes
proposalsRouter.use(authenticate);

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

export const proposalsAppConfig: ExpressAppConfig = {
  router: proposalsRouter,
};

export const proposalsTriggers = triggers;
export const proposalsCrons = crons;
