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
import { UnstructuredRule } from '../../shared/interfaces/governance/UnstructuredRules';
import { v4 } from 'uuid';

export const updateRules = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const validatePayload = await object({
                changes: array().of(unstructuredRule.shape({
                    title: string(),
                    definition: string(),
                    id: string().uuid().required()
                })).min(1).max(32).required(),
                new: array().of(unstructuredRule).max(32).default([]),
                remove: array().of(string().uuid()).max(32).default([]),
                commonId: string().uuid().required()
            }).required().validate({
                ...req.body,
            });

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: validatePayload.commonId }, true);

            hasPermission({ commonMember, key: ACTIONS.UPDATE_COMMON }, true);

            const { unstructuredRules, id: governanceId } = await governanceDb.get({ commonId: validatePayload.commonId }, true)

            if (unstructuredRules.length + validatePayload.new.length > 32) throw new CommonError("Reached max rules limit", validatePayload.new)

            const clonedOriginalRules: UnstructuredRule[] = JSON.parse(JSON.stringify(unstructuredRules))

            validatePayload.changes.forEach(updatedRule => {
                const matchingRuleIndex = unstructuredRules.findIndex((originalRule) => originalRule.id === updatedRule.id);
                if (matchingRuleIndex !== -1) {
                    if (!updatedRule.definition && !updatedRule.title) throw new CommonError("update for rule is not defined", { updatedRule })
                    clonedOriginalRules[matchingRuleIndex] = {
                        title: updatedRule.title || clonedOriginalRules[matchingRuleIndex].title,
                        definition: updatedRule.definition || clonedOriginalRules[matchingRuleIndex].definition,
                        id: clonedOriginalRules[matchingRuleIndex].id
                    }
                }
                else throw new CommonError('rule is not defined in governance', { updatedRule })
            })

            validatePayload.new.forEach(newRule => {
                clonedOriginalRules.push({ ...newRule, id: v4() })
            })

            const removeRuleIds = new Set(validatePayload.remove)


            return await governanceService.updateRules(clonedOriginalRules.filter(rule => !removeRuleIds.has(rule.id)), governanceId);
        },
        {
            req,
            res,
            next,
            successMessage: 'Rules updated successfully'
        }
    )
};
