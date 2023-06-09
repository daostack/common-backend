import { Invitation, INVITATION_TYPES } from "./Invitation";


export interface CircleInvitation extends Invitation {
    circleId: string
    type: INVITATION_TYPES.INVITE_TO_CIRCLE
}