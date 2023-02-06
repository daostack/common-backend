import { responseExecutor } from '../../util';
import { governanceService } from '../services';
import { NextFunction, Request, Response } from 'express';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { hasPermission } from '../../users/business';
import { string, object } from 'yup';
import { actions } from '../../shared/schemas/governance/governanceTemplate/actions'
import { governanceDb } from '../db';
import { CommonError } from '../../util/errors';
import { UnstructuredRule } from '../../shared/interfaces/governance/UnstructuredRules';
import { v4 } from 'uuid';

export const updateActions = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {

            const validatePayload = await object({
                actions: actions,
                commonId: string().uuid().required()
            }).required().validate({
                ...req.body,
            });

            const { id: governanceId } = await governanceDb.get({ commonId: validatePayload.commonId }, true)

            // TODO: Validate permission

            return governanceService.updateActions(validatePayload.actions, governanceId);
        },
        {
            req,
            res,
            next,
            successMessage: 'Actions updated successfully'
        }
    )
};
