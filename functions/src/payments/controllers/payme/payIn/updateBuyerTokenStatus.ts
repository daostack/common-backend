import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { userDb } from '../../../../users/db';
import { ICreatePaymentPageRedisRecord } from 'src/shared/interfaces/payments/payme/ICreatePaymentPageRedisRecord';
import { NextFunction, Request, Response } from 'express';


// Function to recieve updates from PayMe - about buyer token creations, not charging
// transaction_id is the cardId
export const updateBuyerTokenStatus = async (req: Request, res: Response, next: NextFunction) =>

    await responseExecutor(
        async () => {
            const { body } = req;

            const {
                payme_transaction_id,
                payme_signature,
                payme_sale_id,
                payme_status,
                transaction_id: cardId } = body as IPaymeCallbackUpdate;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`md5 verification failed, discarding update`, { cardId }, body);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved update from PayMe`, { cardId }, { ...body });

            const dataString = await redis.getdel('card-' + cardId)

            if (!dataString) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { cardId })
                throw new NotFoundError(cardId, 'pending transasction')
            }

            const data: ICreatePaymentPageRedisRecord = JSON.parse(dataString)
            const userId = data.userId

            if (!await userDb.get(userId, false)) {
                logger.error(`Could not find user!`, { cardId, userId }, body);
                throw new UnauthorizedError()
            }

            logger.notice(`REDIS: found pending transaction! resolving...`, { cardId }, { userId })

            if (payme_status === PAYME_STATUS.ERROR) {
                throw new CommonError('Could not save card!')
            }

            await paymePayInService.updateBuyerTokenStatus(body, { userId, cardId });

            return null;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
