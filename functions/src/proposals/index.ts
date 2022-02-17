import * as functions from "firebase-functions";

import { commonApp, commonRouter } from "../util";
import { RUNTIME_OPTIONS } from "../shared/configs/RUNTIME_OPTIONS";
import { responseExecutor } from "../util/responseExecutor";

import { createVote } from "./business/votes/createVote";
import { discardVote } from "./business/votes/discardVote";
import { createJoinRequest } from "./business/createJoinRequest";
import { createFundingRequest } from "./business/createFundingRequest";

import * as crons from "./crons";
import * as triggers from "./triggers";

const router = commonRouter();

router.post("/create/join", async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await createJoinRequest({
        ...req.body,
        proposerId: req.user.uid,
        ipAddress: req.ipAddress,
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Join request successfully created!",
    }
  );
});

router.post("/create/funding", async (req, res, next) => {
  await responseExecutor(
    async () => {
      return createFundingRequest({
        ...req.body,
        proposerId: req.user.uid,
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Funding request successfully created!",
    }
  );
});

router.post("/create/vote", async (req, res, next) => {
  await responseExecutor(
    async () => {
      return createVote({
        voterId: req.user.uid,
        proposalId: req.body.proposalId,
        outcome: req.body.outcome,
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Successfully ${req.body.outcome} proposal!`,
    }
  );
});

router.post("/delete/vote", async (req, res, next) => {
  await responseExecutor(
    async () => {
      return discardVote({
        voterId: req.user.uid,
        proposalId: req.body.proposalId,
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Successfully deleted the vote!`,
    }
  );
});

export const proposalsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));

export const proposalCrons = crons;
export const proposalTriggers = triggers;
