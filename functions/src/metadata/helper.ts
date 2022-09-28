import { Request, Response, NextFunction } from "express"

import { PROPOSAL_STATE } from '../shared/enums/governance/PROPOSALS';
import { Proposal } from '../shared/interfaces/proposals/Proposal';
import { proposalsDb } from '../proposals/db/proposals';
import { ProposalsCollection } from '../proposals/db/proposals/ProposalsCollection';
import { genericWhere } from '../util/db/genericWhere';
import { isExpired } from '../proposals/business';
import { firestore } from "firebase-admin";
import dayjs from "dayjs";
import { db } from "../settings";

export const helper = async (_req: Request, res: Response, _next: NextFunction) => {
    const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.DISCUSSION })

    await Promise.all(proposals.map(async proposal => {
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

    res.status(200).send('done')
}