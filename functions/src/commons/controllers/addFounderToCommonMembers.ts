import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { commonsServices } from '../services';
import { addFounderToCommonMembers as addFounderToCommonMembersSchema } from '../../shared/schemas/addFounderToCommonMembers'
import { commonsDb } from '../db';
import { ArgumentError } from '../../util/errors';
import { governanceDb } from '../../governance/db';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { validateGov } from '../business/validateGov';
import { circleIndexGuard } from '../../util/circleIndexGuard';


export const addFounderToCommonMembers = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { commonId, circles } = req.body;

            const validatedPayload = await addFounderToCommonMembersSchema.validate({ commonId, circles })

            const common = validateGov(await commonsDb.get(validatedPayload.commonId, true), true);

            const { uid: userId } = req.user

            if (common.founderId !== userId) throw new ArgumentError("user is not common owner", userId)

            if (common.state !== COMMON_STATE.DRAFT) throw new ArgumentError("Common is active", commonId)

            const governance = await governanceDb.get({ governanceId: common.governanceId }, true)

            const validatedCircles = validatedPayload.circles.map(circle => {
                if (!governance.circles[circle]) throw new ArgumentError("Circle doesnt exists on governance", circle)
                return circleIndexGuard(circle)
            })

            return await commonsServices.addFounderToCommonMembers({ userId, common, circles: validatedCircles });
        },
        {
            req,
            res,
            next,
            successMessage: `Added founder as common member`
        }
    );
