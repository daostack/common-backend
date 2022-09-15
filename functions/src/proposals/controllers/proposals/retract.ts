import { Request, Response, NextFunction } from 'express';
import { object, string } from 'yup';
import { isCommonMember } from '../../../commons/business';
import { db } from '../../../settings';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';

import { responseExecutor } from '../../../util';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db/proposals';

import { retract as retractService } from '../../services/proposals/retract'


export const retract = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { proposalId, commonId, userId } = await object({
                proposalId: string().uuid().required(),
                commonId: string().uuid().required(),
                userId: string().required()
            }).validate({ proposalId: req.body.proposalId, commonId: req.body.commonId, userId: req.user.uid })

            await isCommonMember(commonId, userId, true)

            return db.runTransaction(async transaction => {
                const proposal = await proposalsDb.transactional.get(transaction, proposalId, true)

                if (proposal.state !== PROPOSAL_STATE.DISCUSSION &&
                    proposal.state !== PROPOSAL_STATE.VOTING)
                    throw new CommonError("Cant retract proposal thats not in voting or discussion", { proposalId, userId, commonId })

                if (proposal.data.args.proposerId !== userId) throw new CommonError("Unauthorized", { proposalId, userId, commonId })

                return await retractService(proposalId, transaction)
            })

        },
        {
            req,
            res,
            next,
            successMessage: `${req.body.type} proposal retracted`,
        }
    );
};
