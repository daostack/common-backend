import { responseExecutor } from '../../util';
import { createSubCommon } from '../../shared/schemas/createSubCommon';
import { commonsServices } from '../services';
import { NextFunction, Request, Response } from 'express';
import { commonsDb } from '../db';
import { CommonsCollection } from '../db/CommonsCollection';
import { genericWhere } from '../../util/db/genericWhere';
import { Common } from '../../shared/interfaces/commons/Common';
import { CommonError } from '../../util/errors';
import { governanceDb } from '../../governance/db';
import { validateGov } from '../business/validateGov';

export const createSubcommon = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                userId: req.user.uid,
            };

            const validatedPayload = await createSubCommon.validate(payload);

            const { circleId, commonId } = validatedPayload;

            const { governanceId } = validateGov(await commonsDb.get(commonId, true), true)

            const { circles } = await governanceDb.get({ governanceId }, true)

            if (!Object.values(circles).find(circle => circle.id === circleId))
                throw new CommonError('Circle doesnt exist', { circleId, commonId })

            const existingCommon = await genericWhere<Common>(
                CommonsCollection,
                {
                    directParent: { circleId, commonId }
                }
            )

            if (existingCommon.length) throw new CommonError('Subcommon already exists', { commonId })

            return await commonsServices.createSubcommon(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'SubCommon created successfully'
        }
    );
};
