import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from "uuid";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

interface AddCommonMember {
    commonId: string,
    commonMember: Omit<CommonMember, 'joinedAt' | 'id'>
}

export const add = async ({ commonId, commonMember }: AddCommonMember, manager?: TransactionManager) => {

    const id = v4()

    const memberDoc = {
        id,
        joinedAt: Timestamp.now(),
        ...commonMember
    }

    if (manager) {
        manager.set(CommonMembersSubcollection(commonId).doc(id), memberDoc);
    } else {
        await CommonMembersSubcollection(commonId).doc(id).set(memberDoc);
    }

    return memberDoc;
}