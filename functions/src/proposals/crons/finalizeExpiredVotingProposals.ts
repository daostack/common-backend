import * as functions from 'firebase-functions';

import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection, proposalsDb } from '../db';
import { genericWhere } from '../../util/db/genericWhere';
import { isExpired, finalizeVotingProposal, countVotes } from '../business';
import { calculateFinalState } from '../business/proposals/calculateFinalState';
import { db } from '../../settings';
import { calculateTotalMembersWithVotingRights } from '../business/proposals/calculateTotalMembersWithVotingRights';
import { votesSubcollectionDb } from '../db/votes';

export const finalizeExpiredVotingProposals = functions.pubsub
  .schedule('*/5 * * * *') // every 5 min
  .onRun(async () => {
    const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.VOTING })

    await Promise.all(proposals.map(async proposal => {
      if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) {

        await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId)

        await db.runTransaction(async transaction => {
          const votes = await votesSubcollectionDb.transactional
            .getMany({ transaction, proposalId: proposal.id })

          // run calculation of circle count + weights here, 
          // probably need to break the original functions to be functional and reuse them here
        })

        await db.runTransaction(async transaction => {
          const syncedProposal = await proposalsDb.transactional.get(transaction, proposal.id, true)

          await countVotes(syncedProposal, syncedProposal.votes, transaction)

          const finalState = calculateFinalState(syncedProposal);

          logger.info(`Finalizing expired proposal with ID: ${syncedProposal.id} as ${finalState}`, { syncedProposal });

          return await finalizeVotingProposal(syncedProposal, finalState);
        })
      }
    }))
  });
