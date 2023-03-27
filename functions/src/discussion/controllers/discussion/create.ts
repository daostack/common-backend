import { Request, Response, NextFunction } from "express";
import { responseExecutor } from "../../../util";
import { createDiscussionDataValidationScheme } from '../../../shared/schemas/createDiscussion';
import { createDiscussionService } from '../../services'
import { hasPermission } from "../../../users/business";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { ACTIONS } from "../../../shared/enums/governance/ACTIONS";
import { CommonError } from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { runWithTransactionManager } from "../../../util/dbutils/TransactionManager";

export const successMessage = 'Discussion created successfully';

export const createDiscussion = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {
            const validated = await createDiscussionDataValidationScheme.validate({
                ...req.body,
                ownerId: req.user.uid
            });

            return runWithTransactionManager(async (validated, manager) => {
                const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: validated.commonId }, true, manager)
                const governance = await governanceDb.get({ commonId: validated.commonId }, true, manager)
    
                hasPermission({ commonMember, circles: governance.circles, key: ACTIONS.CREATE_DISCUSSION }, true)
    
                const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)
    
                if (validated.circleVisibility?.length) {
                    const commonMemberCircles = new Set([...Object.values(circlesData.circles.map)])
    
                    validated.circleVisibility.forEach(circleId => {
                        if (!commonMemberCircles.has(circleId))
                            throw new CommonError('Cannot set visibility to circle you are not a part of', { circleId })
    
                        findGovCircleWithIndex(governance.circles, circleId)
                    })
                }
    
                return await createDiscussionService(validated, manager);
            }, validated)
        }, {
        req,
        res,
        next,
        successMessage
    })
)