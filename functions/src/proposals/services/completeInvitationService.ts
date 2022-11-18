import { firestore } from "firebase-admin";
import { db } from "../../settings";
import { CircleInvitation } from "../../shared/interfaces/invitations/CircleInvitation";
import { INVITATION_STATUS, INVITATION_TYPES } from "../../shared/interfaces/invitations/Invitation";
import { assignCircleToMemberAction } from "../business";
import { invitationsDb } from "../db/invitations";
import { InvitationTypes } from "../db/invitations/invitationsCollection";


export const completeInvitationService = async (invitation: InvitationTypes, accept: boolean) => {

    if (invitation.type === INVITATION_TYPES.INVITE_TO_CIRCLE) {
        if (accept) {
            try {
                const circleInvitation = invitation as CircleInvitation

                await db.runTransaction(async transaction => {
                    await assignCircleToMemberAction({ circleId: circleInvitation.circleId, commonId: circleInvitation.commonId, userId: circleInvitation.inviteeId }, transaction)
                })

                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.ACCEPTED,
                    acceptedAt: firestore.Timestamp.now()
                })
            } catch (e) {
                logger.error("An error occured completing invitation, marking as expired", { invitation, error: e })
                await invitationsDb.update(invitation.id, {
                    status: INVITATION_STATUS.EXPIRED,
                })
            }
        } else {
            await invitationsDb.update(invitation.id, {
                status: INVITATION_STATUS.DECLINED,
                declinedAt: firestore.Timestamp.now()
            })
        }
    }
}