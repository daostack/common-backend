import * as functions from 'firebase-functions';
import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';

import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { proposalsDb } from '../db/proposals';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';
import { genericWhere } from '../../util/dbutils/genericWhere';
import { isExpired } from '../business';
import { runWithTransactionManager, TransactionManager } from '../../util/dbutils/TransactionManager';

export const moveDiscussionProposalsToVotingCb = async (_dum: any, manager: TransactionManager) => {
  
  const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.DISCUSSION })

  await Promise.all(proposals.map(async proposal => {
    if (await isExpired(proposal, PROPOSAL_STATE.DISCUSSION)) {

      logger.info(`Moving proposal in discussion to voting`, { proposal });

      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.VOTING,
        data: {
          votingExpiresOn: Timestamp.fromDate(dayjs().add(proposal.global.votingDuration, 'h').toDate()),
        }
      }, manager)
    }
  }))
}

export const moveDiscussionProposalsToVoting = functions.pubsub
  .schedule('*/5 * * * *') // every 5 min
  .onRun(() => {
    runWithTransactionManager(moveDiscussionProposalsToVotingCb, undefined)
  });
