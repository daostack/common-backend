import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { ArgumentError } from '../../util/errors';

export const deleteCommon = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const { commonId } = req.query;

            if (!commonId) {
                logger.error('Missing commonId query parameter: ', { commonId });
                throw new ArgumentError('commonId', commonId);
            }

            logger.notice(`User ${req.user.uid} is trying to delete common with ID: ${commonId}`);

            return await commonsServices.delete(commonId);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Common deleted successfully'
        }
    );
};
