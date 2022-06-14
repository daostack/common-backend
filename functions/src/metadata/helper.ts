import { Request, Response, NextFunction } from "express"

import { PROPOSAL_STATE } from '../shared/enums/governance/PROPOSALS';
import { Proposal } from '../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../proposals/db';
import { genericWhere } from '../util/db/genericWhere';
import { isExpired, finalizeProposal } from '../proposals/business';
import { calculateFinalState } from '../proposals/business/proposals/calculateFinalState';

export const helper = async (_req: Request, res: Response, _next: NextFunction) => {
    const proposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.COUNTDOWN })

    Promise.all(proposals.map(async proposal => {
        if (await isExpired(proposal)) {

            const finalState = await calculateFinalState(proposal);

            logger.info(`Finalizing expired proposal with ID: ${proposal.id} as ${finalState}`, { proposal });

            return await finalizeProposal(proposal, finalState);
        }
    }))

    res.status(200).send('im helping!')
}