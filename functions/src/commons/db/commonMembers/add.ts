import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from "uuid";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { DbOperationConfig, setOperation } from '../../../util/db/operations';

interface AddCommonMember {
    commonId: string,
    commonMember: Omit<CommonMember, 'joinedAt' | 'id'>
}

export const add = async ({ commonId, commonMember }: AddCommonMember, config?: DbOperationConfig) => {

    const id = v4()

    const memberDoc = {
        id,
        joinedAt: Timestamp.now(),
        ...commonMember
    }

    await setOperation(config, CommonMembersSubcollection(commonId).doc(id),memberDoc);

    return memberDoc;
}