import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { validatedAnCreateGovernance } from '../business/validatedAnCreateGovernance';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db/common';
import { ArgumentError, CommonError } from '../../util/errors';
import { governanceService } from '../services';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';



export const create = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId }, body: { template, unstructuredRules, commonId } } = req;

            if (!commonId) throw new ArgumentError(commonId)

            const common = await commonsDb.get(commonId, true);

            if (common.founderId !== userId) throw new CommonError("not founder of common, cant create governance", { userId, commonId })

            if (await governanceDb.get({ commonId }, false)) throw new CommonError("Governance exists for common already", { commonId, userId })

            const structuredGovernance = await validatedAnCreateGovernance(commonId, template, unstructuredRules)

            return runWithTransactionManager(governanceService.create, structuredGovernance) ;
        },
        {
            req,
            res,
            next,
            successMessage: `Created governance`
        }
    );
