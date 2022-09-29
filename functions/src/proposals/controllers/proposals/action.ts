import { ACTIONS } from '../../../shared/enums/governance/ACTIONS';
import { Request, Response, NextFunction } from 'express';

import { responseExecutor } from '../../../util';
import { ArgumentError, CommonError } from '../../../util/errors';

import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { hasPermission } from '../../../users/business';
import { createCircle } from '../../business';
import { createCircleArgs } from '../../../shared/schemas/governance/createCircle';
import { db } from '../../../settings';


export const action = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { args, type } = req.body;

            if (!Object.values(ACTIONS).includes(type)) throw new ArgumentError("Unknown action type", req.body)

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: args.commonId }, true)

            if (!hasPermission({ commonMember, key: type })) throw new CommonError("User not allowed", { type, commonId: args.commonId })

            if (type === ACTIONS.CREATE_CIRCLE) {
                const validatedPayload = await createCircleArgs.validate({ ...args, proposerId: req.user.uid })
                return await db.runTransaction(async transaction => {
                    return await createCircle(validatedPayload, transaction)
                });
            }


            throw new ArgumentError("Unimplemented type was used", req.body)
        },
        {
            req,
            res,
            next,
            successMessage: `${req.body.type} action successfully executed`,
        }
    );
};
