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

export const createDiscussion = async (req: Request, res: Response, next: NextFunction) => (
    await responseExecutor(
        async () => {

            const validated = await createDiscussionDataValidationScheme.validate({
                ...req.body,
                ownerId: req.user.uid
            });

            const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: validated.commonId }, true)
            const governance = await governanceDb.get({ commonId: validated.commonId })

            hasPermission({ commonMember, key: ACTIONS.CREATE_DISCUSSION }, true)

            if (validated.circleVisibility?.length) {
                const commonMemberCircles = new Set(commonMember.circlesIds)

                validated.circleVisibility.forEach(circleId => {
                    if (!commonMemberCircles.has(circleId))
                        throw new CommonError('Cannot set visibility to circle you are not a part of', { circleId })

                    if (!findGovCircleWithIndex(governance.circles, circleId).circle)
                        throw new CommonError('Id is not a circle in governance', { circleId })
                })
            }

            return await createDiscussionService(validated);
        }, {
        req,
        res,
        next,
        successMessage: 'Discussion created successfully'
    })
)