import * as functions from "firebase-functions";
import { PROPOSAL_STATE } from "../../shared/enums";
import { Proposal } from "../../shared/interfaces";
import { proposalsDb } from "../db/proposals";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";
import { DbOperationType, genericWhere } from "../../util/db";
import { isExpired } from "../business";
import { db } from "../../settings";
import dayjs from "dayjs";
import { Timestamp } from "firebase-admin/firestore";
import { env } from "../../shared/configs";

export const moveDiscussionProposalsToVotingCb = async () => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, {
    state: PROPOSAL_STATE.DISCUSSION,
  });

  await Promise.all(
    proposals.map(async (proposal) => {
      if (await isExpired(proposal, PROPOSAL_STATE.DISCUSSION)) {
        logger.info(`Moving proposal in discussion to voting`, { proposal });

        await db.runTransaction(async (transaction) => {
          const dbConfig = {
            type: DbOperationType.Transaction,
            transaction,
          } as const;
          await proposalsDb.update(
            proposal.id,
            {
              state: PROPOSAL_STATE.VOTING,
              "data.votingExpiresOn": Timestamp.fromDate(
                dayjs().add(proposal.global.votingDuration, "h").toDate()
              ),
            },
            dbConfig
          );
        });
      }
    })
  );
};

export const moveDiscussionProposalsToVoting = functions
  .region(...env.functions.defaultRegion)
  .pubsub.schedule("*/5 * * * *") // every 5 min
  .onRun(moveDiscussionProposalsToVotingCb);
