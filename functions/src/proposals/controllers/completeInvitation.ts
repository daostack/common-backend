import dayjs from 'dayjs';
import { Request, Response, NextFunction } from 'express';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';
import { boolean, object, string } from 'yup';
import { isCommonMember } from '../../commons/business';
import { INVITATION_STATUS, INVITATION_TYPES } from '../../shared/interfaces/invitations/Invitation';
import { responseExecutor } from '../../util';
import { CommonError } from '../../util/errors';
import { invitationsDb } from '../db/invitations';
import { completeInvitationService } from '../services/completeInvitationService';


export const completeInvitation = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const { invitationId, userId, accept } = await object({
                invitationId: string().uuid().required(),
                userId: string().required(),
                accept: boolean().required()
            }).validate({ invitationId: req.body.invitationId, userId: req.user.uid, accept: req.body.accept })

            const invitation = await invitationsDb.get({ invitationId }, true)

            if (invitation.type === INVITATION_TYPES.INVITE_TO_CIRCLE) {
                await isCommonMember(invitation.commonId, userId, true)
            }

            if (invitation.type === INVITATION_TYPES.INVITE_TO_COMMON) {
                if (await isCommonMember(invitation.commonId, userId, false))
                    throw new CommonError("Cannot invite a user that is already a common member to common",
                        { commonId: invitation.commonId, userId })
            }


            if (dayjs(invitation.expiresAt.toDate()).isBefore(dayjs())) {
                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.EXPIRED
                })

                throw new CommonError("Invitation expired", { invitationId: invitation.id })
            }

            await runWithTransactionManager(completeInvitationService, { invitation, accept })
        },
        {
            req,
            res,
            next,
            successMessage: `Invitation completed`,
        }
    );
};
