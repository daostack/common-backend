import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';
import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { SoftDeleteEntity } from '../../../shared/interfaces/SoftDeleteEntity';


export const add = async (
    commonFeedObject: Omit<CommonFeedObject, keyof Omit<BaseEntity, 'createdAt'> | keyof Omit<SoftDeleteEntity, 'deletedAt'>>,
    commonId: string
) => {
    if (!commonId) return undefined

    const id = v4();

    const commonFeedObjectDoc: CommonFeedObject = {
        ...commonFeedObject,
        isDeleted: false,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    await CommonFeedSubcollection(commonId).doc(id).set(commonFeedObjectDoc);

    return commonFeedObjectDoc;
};

