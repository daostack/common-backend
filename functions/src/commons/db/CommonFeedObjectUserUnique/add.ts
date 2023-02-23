import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { CommonFeedObjectUserUniqueSubcollection } from './CommonFeedObjectUserUniqueSubcollection';
import { CommonFeedObjectUserUnique } from '../../../shared/interfaces/commons/CommonFeedObjectUserUnique';


export const add = async (commonFeedObjectUserUnique: Omit<CommonFeedObjectUserUnique, 'commonId' | keyof Omit<BaseEntity, 'createdAt'>>, commonId: string) => {
    if (!commonId) return undefined

    const id = v4();

    const commonFeedObjectUserUniqueDoc: CommonFeedObjectUserUnique = {
        ...commonFeedObjectUserUnique,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id,
        commonId
    };

    await CommonFeedObjectUserUniqueSubcollection(commonId).doc(id).set(commonFeedObjectUserUniqueDoc);

    return commonFeedObjectUserUniqueDoc;
};

