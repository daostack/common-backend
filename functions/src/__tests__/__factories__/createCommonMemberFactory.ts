import { v4 } from "uuid"
import { User } from "../../shared/interfaces"
import { CommonMember } from "../../shared/interfaces/commons/CommonMember"
import { Timestamp } from 'firebase-admin/firestore';

interface Options {
    user?: User,
    circleIds: string[]
}

export const createCommonMemberFactory =
    ({ user, circleIds }: Options): CommonMember => ({
        id: v4(),
        userId: user?.uid || v4(),
        circleIds,
        joinedAt: Timestamp.now(),
        rulesAccepted: true
    })