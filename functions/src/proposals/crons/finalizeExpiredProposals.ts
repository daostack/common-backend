import * as functions from 'firebase-functions';

import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db';
import { genericWhere } from '../../util/db/genericWhere';
import { isExpired, finalizeProposal } from '../business';

export const finalizeExpiredProposals = functions.pubsub
  .schedule('*/5 * * * *') // every 5 min
  .onRun(async () => {
    const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.COUNTDOWN })

    Promise.all(proposals.map(async proposal => {
      if (await isExpired(proposal)) {

        // CHECK IF PROPOSAL PASSED VOTE COUNT AND PASS IF TRUE

        logger.info(`Finalizing expired proposal with ID: ${proposal.id}`, { proposal });

        return await finalizeProposal(proposal, PROPOSAL_STATE.FAILED);
      }
    }))
  });
