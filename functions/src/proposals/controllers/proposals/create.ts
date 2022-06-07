import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { Request, Response, NextFunction } from 'express';

import { responseExecutor } from '../../../util';
import { ArgumentError, CommonError } from '../../../util/errors';

import { memberAdmittanceArgs } from '../../../shared/schemas/governance/memberAdmittance';
import { fundsAllocationArgs } from '../../../shared/schemas/governance/fundsAllocation';

import { createFundsAllocation } from '../../services/proposals/createFundsAllocation';
import { createMemberAdmittance } from '../../services/proposals/createMemberAdmittance';
import { hasPermission } from '../../../users/business';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';


export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { args, type } = req.body;

            if (!Object.values(PROPOSALS).includes(type)) throw new ArgumentError("Unknown type", req.body)

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: args.commonId }, true)

            if (type !== PROPOSALS.MEMBER_ADMITTANCE &&
                !hasPermission({ commonMember, key: type })) throw new CommonError("User not allowed", { type, commonId: args.commonId })

            if (type === PROPOSALS.FUNDS_ALLOCATION) {
                const validatedPayload = await fundsAllocationArgs.validate({ ...args, proposerId: req.user.uid })
                return createFundsAllocation(validatedPayload);
            }

            if (type === PROPOSALS.MEMBER_ADMITTANCE) {
                const validatedPayload = await memberAdmittanceArgs.validate({ ...args, proposerId: req.user.uid })
                return createMemberAdmittance(validatedPayload);
            }

            throw new ArgumentError("Unimplemented type was used", req.body)
        },
        {
            req,
            res,
            next,
            successMessage: `${req.body.type} proposal successfully created`,
        }
    );
};
