import { Nullable } from '../../shared/types/Nullable';
import { Common } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from './index';
import { ArgumentError, NotFoundError } from '../../util/errors';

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
export const get = async (commonId: string): Promise<Common> => {
    if (!commonId) throw new ArgumentError('commonId', commonId);

    const common = (
        await CommonsCollection
            .doc(commonId)
            .get()
    ).data() as Nullable<Common>;

    logger.info(common)

    if (!common) throw new NotFoundError(commonId, 'common');

    return common;
};
