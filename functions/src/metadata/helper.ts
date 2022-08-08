import { Request, Response, NextFunction } from "express"

import { PROPOSAL_STATE } from '../shared/enums/governance/PROPOSALS';
import { Proposal } from '../shared/interfaces/proposals/Proposal';
import { ProposalsCollection, proposalsDb } from '../proposals/db';
import { genericWhere } from '../util/db/genericWhere';
import { countVotes, finalizeVotingProposal, isExpired } from '../proposals/business';
import { db } from "../settings";
import { calculateFinalState } from "../proposals/business/proposals/calculateFinalState";
import { firestore } from "firebase-admin";
import dayjs from "dayjs";

export const helper = async (_req: Request, res: Response, _next: NextFunction) => {

    const proposalsVoting = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.VOTING })
    const proposalsDiscussion = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.DISCUSSION })

    await Promise.all(proposalsVoting.map(async proposal => {
        if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) {

            await db.runTransaction(async transaction => {
                const syncedProposal = await proposalsDb.transactional.get(transaction, proposal.id, true)

                await countVotes(syncedProposal, syncedProposal.votes, transaction)

                const finalState = calculateFinalState(syncedProposal);

                logger.info(`Finalizing expired proposal with ID: ${syncedProposal.id} as ${finalState}`, { syncedProposal });

                return await finalizeVotingProposal(syncedProposal, finalState);
            })
        }
    }))

    await Promise.all(proposalsDiscussion.map(async proposal => {
        if (await isExpired(proposal, PROPOSAL_STATE.DISCUSSION)) {

            logger.info(`Moving proposal in discussion to voting`, { proposal });

            await db.runTransaction(async transaction => {
                await proposalsDb.transactional.update(transaction, proposal.id, {
                    state: PROPOSAL_STATE.VOTING,
                    data: {
                        votingExpiresOn: firestore.Timestamp.fromDate(dayjs().add(proposal.global.votingDuration, 'h').toDate()),
                    }
                })
            })

        }
    }))

    res.status(200).send('lord')
}