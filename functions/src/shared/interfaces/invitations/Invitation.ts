import { Timestamp } from 'firebase-admin/firestore';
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

    expiresAt: Timestamp

    acceptedAt: Timestamp | null

    declinedAt: Timestamp | null

    status: INVITATION_STATUS

    type: INVITATION_TYPES
}
