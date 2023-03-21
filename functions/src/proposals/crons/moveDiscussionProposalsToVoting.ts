import * as functions from 'firebase-functions';
import { regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { proposalsDb } from '../db/proposals';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';
import { genericWhere } from '../../util/db/genericWhere';
import { isExpired } from '../business';
import { db } from '../../settings';
import dayjs from 'dayjs';
import { Timestamp } from 'firebase-admin/firestore';

export const moveDiscussionProposalsToVotingCb = async () => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.DISCUSSION })

  await Promise.all(proposals.map(async proposal => {
    if (await isExpired(proposal, PROPOSAL_STATE.DISCUSSION)) {

      logger.info(`Moving proposal in discussion to voting`, { proposal });

      await db.runTransaction(async transaction => {
        await proposalsDb.transactional.update(transaction, proposal.id, {
          state: PROPOSAL_STATE.VOTING,
          data: {
            votingExpiresOn: Timestamp.fromDate(dayjs().add(proposal.global.votingDuration, 'h').toDate()),
          }
        })
      })

    }
  }))
}

export const moveDiscussionProposalsToVoting = functions.region(...regions).runWith(VPC_CONNECTOR).pubsub
  .schedule('*/5 * * * *') // every 5 min
  .onRun(moveDiscussionProposalsToVotingCb);
