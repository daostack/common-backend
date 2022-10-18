import { responseExecutor } from '../../util';
import { governanceUpdateRulesValidationSchema } from '../../shared/schemas/governanceUpdate';
import { governanceService } from '../services';
import { NextFunction, Request, Response } from 'express';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { hasPermission } from '../../users/business';


export const updateRules = async (req: Request, res: Response, next: NextFunction) => {
	await responseExecutor(
		async () => {
			const commonId = req.body.commonId;
			const validatePayload = await governanceUpdateRulesValidationSchema.validate({
				...req.body,
				userId: req.user.uid,
			});
			
			const commonMember = await CommonMembersSubcollectionDb.get({userId: req.user.uid, commonId}, true);	
			hasPermission({commonMember, key: ACTIONS.UPDATE_COMMON}, true);

			return await governanceService.updateRules(validatePayload.governanceId, validatePayload.changes.unstructuredRules);
			
		},
		{
			req,
			res,
			next,
			successMessage: 'Rules updated successfully'
		}
	)
};
