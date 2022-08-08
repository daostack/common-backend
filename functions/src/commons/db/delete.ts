import { ArgumentError } from '../../util/errors';
import { CommonsCollection } from './';

/**
 * Deletes common. Use carefully. If you want to cleanly delete the
 * common use `delete` method from the common's services
 *
 * Doesn't delete the members subcollection 
 * 
 * @param commonId - The id of the common we want to delete
 *
 * @throws { CommonError } - If the common ID is not provided
 */
export const deleteCommon = async (commonId: string) => {
    if (!commonId) throw new ArgumentError('commonId');

    logger.notice(`Deleting common with ID: ${commonId}`);

    return (await CommonsCollection.doc(commonId).delete());
};
