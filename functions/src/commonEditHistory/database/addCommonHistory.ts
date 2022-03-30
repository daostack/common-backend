import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';

import { commonHistoryCollection } from './index';
import { ICommonEditHistory } from '../../shared/interfaces/commons/ICommonEditHistory';
import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { IUpdatableCommon } from '../../shared/interfaces/commons/IUpdatableCommon';

/**
 * Add a record of original and new common data to commonEditHistory collection
 * to the database
 *
 * @param commonUpdate     - info of the common that needs to be updated includeing
 *                           the new common to save and the user responsible for the changes
 */
export const addCommonHistory = async (originalCommon: ICommon, changes: IUpdatableCommon, userId: string): Promise<ICommonEditHistory> => {
  const commonHistoryRecordDoc: ICommonEditHistory = {
    id: v4(),
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    commonId: originalCommon.id,
    changedBy: userId,
    originalDocument: originalCommon,
    newDocument: changes as ICommon,
  };

  await commonHistoryCollection
    .doc(commonHistoryRecordDoc.id)
    .set(commonHistoryRecordDoc);

  return commonHistoryRecordDoc;
};
