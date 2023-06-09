import { Invitation, INVITATION_TYPES } from "./Invitation";


export interface CommonInvitation extends Invitation {
    circleIds: string[]
    type: INVITATION_TYPES.INVITE_TO_COMMON
}