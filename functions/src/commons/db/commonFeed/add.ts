import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { CommonFeedSubcollection } from './CommonFeedSubcollection';
import { CommonFeedObject } from '../../../shared/interfaces/commons/CommonFeedObject';
import { DbOperationConfig, setOperation } from '../../../util/db/operations';


export const add = async (commonFeedObject: Omit<CommonFeedObject, keyof Omit<BaseEntity, 'createdAt'>>, commonId: string, config?: DbOperationConfig) => {
    if (!commonId) return undefined

    const id = v4();

    const commonFeedObjectDoc: CommonFeedObject = {
        ...commonFeedObject,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id
    };

    await setOperation(config, CommonFeedSubcollection(commonId).doc(id), commonFeedObjectDoc);

    return commonFeedObjectDoc;
};

