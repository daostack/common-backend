import { Timestamp } from 'firebase-admin/firestore';
import { TransactionManager } from '../../util/dbutils/TransactionManager';
import { addCommonMember } from '../../commons/business';
import { commonsDb } from '../../commons/db/common';
import { CircleInvitation } from "../../shared/interfaces/invitations/CircleInvitation";
import { CommonInvitation } from '../../shared/interfaces/invitations/CommonInvitation';
import { INVITATION_STATUS, INVITATION_TYPES } from "../../shared/interfaces/invitations/Invitation";
import { assignCircleToMemberAction } from "../business";
import { invitationsDb } from "../db/invitations";
import { InvitationTypes } from "../db/invitations/invitationsCollection";


export const completeInvitationService = async (payload: {invitation: InvitationTypes, accept: boolean}, manager: TransactionManager) => {
    const {invitation, accept} = payload;

    if (invitation.type === INVITATION_TYPES.INVITE_TO_CIRCLE) {
        if (accept) {
            try {
                const circleInvitation = invitation as CircleInvitation

                await assignCircleToMemberAction({ circleId: circleInvitation.circleId, commonId: circleInvitation.commonId, userId: circleInvitation.inviteeId }, manager)
                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.ACCEPTED,
                    acceptedAt: Timestamp.now()
                }, manager)
            } catch (e) {
                logger.error("An error occured completing invitation, marking as expired", { invitation, error: e })
                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.EXPIRED,
                }, manager)
            }
        } else {
            await invitationsDb.update(invitation.id, {
                status: INVITATION_STATUS.DECLINED,
                declinedAt: Timestamp.now()
            }, manager)
        }
    }

    if (invitation.type === INVITATION_TYPES.INVITE_TO_COMMON) {
        if (accept) {
            try {
                const commonInvitation = invitation as CommonInvitation

                const common = await commonsDb.get(commonInvitation.commonId, true, manager)

                await addCommonMember(common, invitation.inviteeId, commonInvitation.circleIds, true, manager)

                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.ACCEPTED,
                    acceptedAt: Timestamp.now()
                }, manager)
            } catch (e) {
                logger.error("An error occured completing invitation, marking as expired", { invitation, error: e })
                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.EXPIRED,
                }, manager)
            }
        } else {
            await invitationsDb.update(invitation.id, {
                status: INVITATION_STATUS.DECLINED,
                declinedAt: Timestamp.now()
            }, manager)
        }
    }
}