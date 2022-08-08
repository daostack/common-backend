import { Nullable } from '../../shared/types/Nullable';
import { Common } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from './index';
import { ArgumentError, NotFoundError } from '../../util/errors';
import { firestore } from 'firebase-admin';

/**
 * Gets common by id
 *
 * @param commonId - The ID of the common, that you want to find
 *
 * @throws { ArgumentError } - If the commonId param is with falsy value
 * @throws { NotFoundError } - If the common is not found
 *
 * @returns - The found common
 */
export const get = async (commonId: string, throws = true) => {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = (
        await CommonsCollection
            .doc(commonId)
            .get()
    ).data() as Nullable<Common>;

    logger.info(common)

    if (!common && throws) throw new NotFoundError(commonId, 'common');

    return common;
};


interface GetCommonTransactional {
    transaction: firestore.Transaction,
    commonId: string
}


export const getCommonTransactional = async ({ transaction, commonId }: GetCommonTransactional, throws = false) => {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = (await transaction.get(CommonsCollection.doc(commonId))).data();

    if (!common && throws) throw new NotFoundError(commonId, 'common');

    return common;
};
