import * as functions from "firebase-functions";
import { PROPOSAL_STATE } from "../../shared/enums/governance/PROPOSALS";
import { Proposal } from "../../shared/interfaces/proposals/Proposal";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";
import { genericWhere } from "../../util/dbutils/genericWhere";

import { countAndFinalizeProposal } from "../business/proposals/countAndFinalizeProposal";
import { runWithTransactionManager, TransactionManager } from "../../util/dbutils/TransactionManager";

export const finalizeExpiredVotingProposalsCb = async (_dum: any, manager: TransactionManager) => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, {
    state: PROPOSAL_STATE.VOTING,
  }, {
    transaction: manager.transaction
  });

  await Promise.all(
    proposals.map(async (proposal) => {
      try {
        return countAndFinalizeProposal(proposal.id);
      } catch (e) {
        logger.error("An error occured on proposal voting finalization", {
          proposal,
          error: e,
        });
      }
    })
  );
};

export const finalizeExpiredVotingProposals = functions
  .pubsub.schedule("*/1 * * * *") // every 1 min
  .onRun(() => runWithTransactionManager(async (_dum, manager) => {
    return finalizeExpiredVotingProposalsCb(_dum, manager);
  }, undefined))
