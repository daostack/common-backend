import { Request, Response, NextFunction } from 'express';

import { responseExecutor } from '../../../util';
import { ArgumentError, CommonError } from '../../../util/errors';
import { ACTIONS, assignCircleActionArgs, createCircleArgs, createProjectActionArgs, removeCircleActionArgs } from '../../../shared';
import { governanceDb } from '../../../governance/db';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { hasPermission } from '../../../users/business';

import { assignCircleToMemberAction, createCircleAction } from '../../business';
import { createProjectAction } from '../../business/proposals/createProjectAction';
import { circleInvitationActionArgs, inviteToCircleAction } from '../../business/proposals/inviteToCircleAction';
import { commonInvitationActionArgs, inviteToCommonAction } from '../../business/proposals/inviteToCommonAction';
import { removeCircleFromMemberAction } from '../../business/proposals/removeCircleFromMemberAction';
import { addCommonMember, isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db/common';
import { pinOrUnpinFeedItem } from '../../../shared/schemas/pinOrUnpinFeedItem';
import { pinOrUnpinFeedItemAction } from '../../../commons/business/pinOrUnpinFeedItemAction';
import { runWithTransactionManager } from '../../../util/dbutils/TransactionManager';
import { USER_ROLES } from '../../../shared/enums/USER_ROLES';


export const action = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await responseExecutor(
            async () => {
                const { args, type } = req.body;

                return runWithTransactionManager(async ({ args, type }, manager): Promise<unknown> => {
                    if (!Object.values(ACTIONS).includes(type)) throw new ArgumentError("Unknown action type", req.body)

                    let isAllowed = false;
                    if (req.user?.roles?.includes(USER_ROLES.ADMIN)) {
                        isAllowed = true;
                    } else {
                        const commonMember = await CommonMembersSubcollectionDb.get({ userId: req.user.uid, commonId: args?.commonId }, true)
                        const governance = await governanceDb.get({ commonId: args.commonId }, true)
                        isAllowed = Boolean(hasPermission({ commonMember, circles: governance.circles, key: type }))
                    }
                
                    if (!isAllowed) throw new CommonError("User not allowed", { type, commonId: args.commonId })

                    if (type === ACTIONS.CREATE_CIRCLE) {
                        const validatedPayload = await createCircleArgs.validate({ ...args, proposerId: req.user.uid })
                        return await createCircleAction(validatedPayload, manager)                        
                    }

                    if (type === ACTIONS.ASSIGN_CIRCLE) {
                        const validatedPayload = await assignCircleActionArgs.validate(args);
                        const isMember = await !isCommonMember(validatedPayload.commonId, validatedPayload.userId);
                        if (isMember) {
                            await assignCircleToMemberAction(validatedPayload, manager)
                        } else {
                            const common = await commonsDb.get(validatedPayload.commonId, true, manager)
                            await addCommonMember(common, validatedPayload.userId, [validatedPayload.circleId], true, manager)
                        }
                        return;
                    }

                    if (type === ACTIONS.LEAVE_CIRCLE) {
                        const validatedPayload = await removeCircleActionArgs.validate({ ...args, userId: req.user.uid })
                        return removeCircleFromMemberAction(validatedPayload, manager, true)
                    }

                    if (type === ACTIONS.CREATE_PROJECT) {
                        const validatedPayload = await createProjectActionArgs.validate({ ...args, userId: req.user.uid })
                        return createProjectAction(validatedPayload, manager)
                    }

                    if (type === ACTIONS.INVITE_TO_CIRCLE) {
                        const validatedPayload = await circleInvitationActionArgs.validate({ ...args, inviterId: req.user.uid })
                        return inviteToCircleAction(validatedPayload)
                    }

                    if (type === ACTIONS.INVITE_TO_COMMON) {
                        const validatedPayload = await commonInvitationActionArgs.validate({ ...args, inviterId: req.user.uid })
                        return inviteToCommonAction(validatedPayload)
                    }

                    if (type === ACTIONS.PIN_OR_UNPIN_FEED_ITEMS) {
                        const validatedPayload = await pinOrUnpinFeedItem.validate({ ...args, userId: req.user.uid })
                        return pinOrUnpinFeedItemAction(validatedPayload)
                    }

                    throw new ArgumentError("Unimplemented type was used", req.body)
                        }, {args, type}, req.user.uid)
        },
        {
            req,
            res,
            next,
            successMessage: `${req.body.type.toString().replace(/_/g, ' ').toLowerCase()} action successfully executed`,
        })
    } catch (e) {
        logger.debug('An error occurred before calling the response executor of the action', {
            error: e
          });
      
        return next(e);
    } 
};
