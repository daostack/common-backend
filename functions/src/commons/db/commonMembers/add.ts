import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from "uuid";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';

interface AddCommonMember {
    commonId: string,
    commonMember: Omit<CommonMember, "tokenBalance" | 'joinedAt' | 'id'>
}

export const add = async ({ commonId, commonMember }: AddCommonMember) => {

    const id = v4()

    const memberDoc = {
        id,
        joinedAt: Timestamp.now(),
        tokenBalance: 0,
        ...commonMember
    }

    await CommonMembersSubcollection(commonId).doc(id).set(memberDoc);

    return memberDoc;
}