import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';
import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const add = async (commonFeedObject: Omit<CommonFeedObject, keyof Omit<BaseEntity, 'createdAt'>>, commonId: string, manager?: TransactionManager) => {
    if (!commonId) return undefined

    const id = v4();

    const commonFeedObjectDoc: CommonFeedObject = {
        ...commonFeedObject,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    if (manager) {
        manager.set(CommonFeedSubcollection(commonId).doc(id),commonFeedObjectDoc);
    } else {
        await CommonFeedSubcollection(commonId).doc(id).set(commonFeedObjectDoc);
    } 

    return commonFeedObjectDoc;
};

