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
import { getProposalTypeWeights } from '../../business/proposals/getProposalTypeWeights';
import { fixProposalCircleVisibility } from '../../business/proposals/fixCircleVisibility';

const circleVisibilitySchema = array().of(string().required()).default([])


export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { args, type } = req.body;

            if (!Object.values(PROPOSALS).includes(type)) throw new ArgumentError("Unknown type", req.body)

            const governance = await governanceDb.get({ commonId: args.commonId }, true)

            let circleVisibility = await circleVisibilitySchema.validate(args.circleVisibility);
            const proposalWeights = await getProposalTypeWeights(type, {
                commonId: args.commonId,
                circleId: args.circleId,
            })
            if (circleVisibility.length > 0) {
                circleVisibility = fixProposalCircleVisibility({ circleVisibility, weights: proposalWeights, governance });
            }

            if (type === PROPOSALS.MEMBER_ADMITTANCE) {
                const validatedPayload = await memberAdmittanceArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createMemberAdmittance(validatedPayload);
            }

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: args.commonId }, true)

            if (!hasPermission({ commonMember, circles: governance.circles, key: type })) throw new CommonError("User not allowed", { type, commonId: args.commonId })

            if (type === PROPOSALS.FUNDS_ALLOCATION) {
                const validatedPayload = await fundsAllocationArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createFundsAllocation(validatedPayload);
            }

            if (type === PROPOSALS.DELETE_COMMON) {
                const validatedPayload = await deleteCommonArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return deleteCommon(validatedPayload);
            }

            if (type === PROPOSALS.CREATE_CIRCLE) {
                const validatedPayload = await createCircleArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createCircleAction(validatedPayload);
            }

            if (type === PROPOSALS.SURVEY) {
                const validatedPayload = await surveyArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createSurvey(validatedPayload);
            }

            if (type === PROPOSALS.ASSIGN_CIRCLE) {
                const validatedPayload = await assignCircleArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createAssignCircle(validatedPayload);
            }

            if (type === PROPOSALS.REMOVE_CIRCLE) {
                const validatedPayload = await removeCircleArgs.validate({ ...args, circleVisibility, proposerId: req.user.uid })
                return createRemoveCircle(validatedPayload);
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
