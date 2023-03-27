import { array, string } from 'yup';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { Request, Response, NextFunction } from 'express';

import { responseExecutor } from '../../../util';
import { ArgumentError, CommonError } from '../../../util/errors';

import { memberAdmittanceArgs } from '../../../shared/schemas/governance/memberAdmittance';
import { fundsAllocationArgs } from '../../../shared/schemas/governance/fundsAllocation';
import { assignCircleArgs } from '../../../shared/schemas/governance/assignCircle';
import { removeCircleArgs } from '../../../shared/schemas/governance/removeCircle';
import { surveyArgs } from '../../../shared/schemas/governance/survey';
import { createCircleArgs } from '../../../shared/schemas/governance/createCircle';

import { createFundsAllocation } from '../../services/proposals/createFundsAllocation';
import { createMemberAdmittance } from '../../services/proposals/createMemberAdmittance';
import { createAssignCircle } from '../../services/proposals/createAssignCircle';
import { createRemoveCircle } from '../../services/proposals/createRemoveCircle';
import { createSurvey } from '../../services/proposals/createSurvey';
import { deleteCommon } from '../../services/proposals/deleteCommon';
import { createCircleAction } from '../../services/proposals/createCircle';

import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { hasPermission } from '../../../users/business';
import { deleteCommonArgs } from '../../../shared/schemas/governance/deleteCommon';
import { governanceDb } from '../../../governance/db';
import { runWithTransactionManager } from '../../../util/dbutils/TransactionManager';
import { getProposalTypeWeights } from '../../business/proposals/getProposalTypeWeights';
import { validateProposalCircleVisibility } from '../../business/proposals/validateCircleVisibility';

const circleVisibilitySchema = array().of(string().required()).default([])


export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { args, type } = req.body;

            return runWithTransactionManager(async ({args, type}, manager) => {
                if (!Object.values(PROPOSALS).includes(type)) throw new ArgumentError("Unknown type", req.body)

            const governance = await governanceDb.get({ commonId: args.commonId }, true, manager)

            const circleVisibility = await circleVisibilitySchema.validate(args.circleVisibility);
            const proposalWeights = await getProposalTypeWeights(type, {
                commonId: args.commonId,
                circleId: args.circleId,
            })
            validateProposalCircleVisibility({ circleVisibility, weights: proposalWeights, governance });

            if (type === PROPOSALS.MEMBER_ADMITTANCE) {
                const validatedPayload = await memberAdmittanceArgs.validate({ ...args, proposerId: req.user.uid })
                return createMemberAdmittance(validatedPayload, manager);
            }

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: args.commonId }, true, manager)

            if (!hasPermission({ commonMember, circles: governance.circles, key: type })) throw new CommonError("User not allowed", { type, commonId: args.commonId })

            if (type === PROPOSALS.FUNDS_ALLOCATION) {
                const validatedPayload = await fundsAllocationArgs.validate({ ...args, proposerId: req.user.uid })
                return createFundsAllocation(validatedPayload, manager);
            }

            if (type === PROPOSALS.DELETE_COMMON) {
                const validatedPayload = await deleteCommonArgs.validate({ ...args, proposerId: req.user.uid })
                return deleteCommon(validatedPayload, manager);
            }

            if (type === PROPOSALS.CREATE_CIRCLE) {
                const validatedPayload = await createCircleArgs.validate({ ...args, proposerId: req.user.uid })
                return createCircleAction(validatedPayload, manager);
            }

            if (type === PROPOSALS.SURVEY) {
                const validatedPayload = await surveyArgs.validate({ ...args, proposerId: req.user.uid })
                return createSurvey(validatedPayload, manager);
            }

            if (type === PROPOSALS.ASSIGN_CIRCLE) {
                const validatedPayload = await assignCircleArgs.validate({ ...args, proposerId: req.user.uid })
                return createAssignCircle(validatedPayload, manager);
            }

            if (type === PROPOSALS.REMOVE_CIRCLE) {
                const validatedPayload = await removeCircleArgs.validate({ ...args, proposerId: req.user.uid })
                return createRemoveCircle(validatedPayload, manager);
            }

            throw new ArgumentError("Unimplemented type was used", req.body)
            }, {args, type});
        },
        {
            req,
            res,
            next,
            successMessage: `${req.body.type} proposal successfully created`,
        }
    );
};
