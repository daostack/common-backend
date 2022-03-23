import admin from 'firebase-admin';
import WriteResult = admin.firestore.WriteResult;

import { Nullable } from '../../shared/types/Nullable';
import { ArgumentError } from '../../util/errors';
import { CommonsCollection } from './';

/**
 * Deletes common. Use carefully. If you want to cleanly delete the
 * common use `delete` method from the common's services
 *
 * @param commonId - The id of the common we want to delete
 *
 * @throws { CommonError } - If the common ID is not provided
 */
export const deleteCommon = async (commonId: Nullable<string>): Promise<WriteResult> => {
    if (!commonId) throw new ArgumentError('commonId');

    logger.notice(`Deleting common with ID: ${commonId}`);

    return (await CommonsCollection.doc(commonId).delete());
};
