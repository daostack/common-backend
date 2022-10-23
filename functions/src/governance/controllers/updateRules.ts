import { responseExecutor } from '../../util';
import { governanceService } from '../services';
import { NextFunction, Request, Response } from 'express';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { hasPermission } from '../../users/business';
import { array, string, object } from 'yup';
import { unstructuredRule } from '../../shared/schemas/governance/governanceTemplate/unstructuredRules'
import { governanceDb } from '../db';
import { CommonError } from '../../util/errors';

export const updateRules = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const validatePayload = await object({
                changes: array().of(unstructuredRule.shape({
                    id: string().uuid().required()
                })).min(1).max(32).required(),
                commonId: string().uuid().required()
            }).required().validate({
                ...req.body,
            });

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: validatePayload.commonId }, true);

            hasPermission({ commonMember, key: ACTIONS.UPDATE_COMMON }, true);

            const { unstructuredRules, id: governanceId } = await governanceDb.get({ commonId: validatePayload.commonId }, true)

            const clonedOriginalRules = structuredClone(unstructuredRules)

            validatePayload.changes.forEach(updatedRule => {
                const matchingRuleIndex = unstructuredRules.findIndex((originalRule) => originalRule.id === updatedRule.id);
                if (matchingRuleIndex !== -1)
                    clonedOriginalRules[matchingRuleIndex] = {
                        ...updatedRule,
                        id: clonedOriginalRules[matchingRuleIndex].id
                    }
                else throw new CommonError('rule is not defined in governance', { updatedRule })
            })

            return await governanceService.updateRules(clonedOriginalRules, governanceId);
        },
        {
            req,
            res,
            next,
            successMessage: 'Rules updated successfully'
        }
    )
};
