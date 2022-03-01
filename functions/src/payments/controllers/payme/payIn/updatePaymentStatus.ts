import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { md5Verification } from '../../../providers/payme/utils';
import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { commonDb } from '../../../../common/database';
import { CONTRIBUTION } from '../../../../shared/enums/CONTRIBUTION';

interface Queries {
    saveCard: boolean,
    contributionType: CONTRIBUTION
}

export const updatePaymentStatus = async (req: Request<unknown, unknown, IPaymeCallbackUpdate, Queries>, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { body, query } = req;

            const {
                payme_transaction_id,
                payme_signature,
                payme_sale_id,
                payme_status,
                transaction_id: paymentId } = body;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`md5 verification failed, discarding update`, { paymentId }, body);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved update from PayMe`, { paymentId }, { ...body });

            const commonId = await redis.getdel(paymentId)

            if (!commonId) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { paymentId, commonId })
                throw new NotFoundError(paymentId, 'pending transasction')
            }

            if (!await commonDb.get(commonId)) {
                logger.error(`Could not find common!`, { commonId, paymentId }, body);
                throw new UnauthorizedError()
            }

            logger.notice(`REDIS: found pending transaction! resolving...`, { commonId, paymentId, body })

            if (payme_status === PAYME_STATUS.ERROR) {
                throw new CommonError('Could not save card!')
            }

            await paymePayInService.updatePaymentStatus({ body, identifiers: { paymentId, commonId }, query });

            return null;
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
