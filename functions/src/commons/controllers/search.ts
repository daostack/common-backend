import { responseExecutor } from '../../util';
import { commonsDb } from '../db/common';
import { SearchCommonsOptions } from '../../shared/interfaces/commons/SearchCommonsOptions';
import { ArgumentError } from '../../util/errors';
import { NextFunction, Request, Response } from 'express';

export const search = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const searchOptions: SearchCommonsOptions = { ...req.query };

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
