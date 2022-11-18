import { firestore } from "firebase-admin"
import { BaseEntity } from "../BaseEntity"

export enum INVITATION_STATUS {
    ACCEPTED = 'accepted',
    DECLINED = 'declined',
    EXPIRED = 'expired',
    PENDING = 'pending'
}

export enum INVITATION_TYPES {
    INVITE_TO_CIRCLE = 'INVITE_TO_CIRCLE',
    INVITE_TO_COMMON = 'INVITE_TO_COMMON'
}

export interface Invitation extends BaseEntity {
    commonId: string

    inviterId: string

    inviteeId: string

    expiresAt: firestore.Timestamp

    acceptedAt: firestore.Timestamp | null

    declinedAt: firestore.Timestamp | null

    status: INVITATION_STATUS

    type: INVITATION_TYPES
}
