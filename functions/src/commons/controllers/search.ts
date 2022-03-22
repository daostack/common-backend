import { responseExecutor } from '../../util';
import { commonsDb } from '../db';
import { ISearchCommonsOptions } from '../../shared/interfaces/commons/ISearchCommonsOptions';
import { ArgumentError } from '../../util/errors';

export const search = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const searchOptions: ISearchCommonsOptions = { ...req.query };

            if (Object.keys(searchOptions).length) throw new ArgumentError('No searching parameters provided');

            return await commonsDb.search(req.query);
        },
        {
            req,
            res,
            next,
            successMessage: 'Common(s) found'
        }
    );
};
