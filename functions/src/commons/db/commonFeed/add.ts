import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { CommonMembersSubcollection } from './CommonFeedSubcollection';
import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';


export const add = async (commonFeedObject: Omit<CommonFeedObject, keyof Omit<BaseEntity, 'createdAt'>>, commonId: string) => {
    if (!commonId) return undefined

    const id = v4();

    const commonFeedObjectDoc = {
        ...commonFeedObject,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    await CommonMembersSubcollection(commonId).doc(id).set(commonFeedObjectDoc);

    return commonFeedObjectDoc;
};

