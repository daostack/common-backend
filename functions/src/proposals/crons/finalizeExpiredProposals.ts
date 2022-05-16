import * as functions from 'firebase-functions';

import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../db';
import { genericWhere } from '../../util/db/genericWhere';
import { isExpired, finalizeProposal } from '../business';
import { calculateFinalState } from '../business/proposals/calculateFinalState';

export const finalizeExpiredProposals = functions.pubsub
  .schedule('*/5 * * * *') // every 5 min
  .onRun(async () => {
    const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.COUNTDOWN })

    Promise.all(proposals.map(async proposal => {
      if (await isExpired(proposal)) {

        const finalState = await calculateFinalState(proposal);

        logger.info(`Finalizing expired proposal with ID: ${proposal.id} as ${finalState}`, { proposal });

        return await finalizeProposal(proposal, finalState);
      }
    }))
  });
