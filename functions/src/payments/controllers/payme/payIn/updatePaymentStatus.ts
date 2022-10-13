import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { getClientKey, getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { IPaymeCallbackUpdate } from "../../../../shared/interfaces/payments/payme/IPaymeCallbackUpdate";
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { commonsDb } from '../../../../commons/db';
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { CONTRIBUTION_SOURCE_TYPE } from '../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { paymePayInProvider } from '../../../providers/payme/payIn';

interface Query {
    [key: string]: string,
}

// recieves updates from payme when creating an immediate charge payment page
export const updatePaymentStatus = async (req: Request<{ [key: string]: string; }, unknown, IPaymeCallbackUpdate, Query>, res: Response, next: NextFunction) =>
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

            logger.notice(`Recieved payment update from PayMe`, { paymentId }, { ...body });

            const paymentRedis = await redis.getdel('payment-' + paymentId)

            if (!paymentRedis) throw new CommonError("Recieved update for payment that does not exist in REDIS...", { body, req })

            const { commonId, userId, amount } = JSON.parse(paymentRedis)

            const { saveCard, contributionType, contributionSourceType } = query as {
                saveCard: string,
                contributionType: CONTRIBUTION,
                contributionSourceType: CONTRIBUTION_SOURCE_TYPE
            }

            if (!commonId) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { paymentId, commonId })
                throw new NotFoundError(paymentId, 'pending transasction')
            }

            if (!await commonsDb.get(commonId, false)) {
                logger.error(`Could not find common!`, { commonId, paymentId }, body);
                throw new UnauthorizedError()
            }

            logger.notice(`REDIS: found pending transaction! resolving...`, { commonId, paymentId, body })

            if (payme_status === PAYME_STATUS.ERROR) {
                throw new CommonError('Could not save card!')
            }

            const payment = await paymePayInProvider.getPayment({
                seller_payme_id: await getSellerStoreKey(),
                payme_client_key: await getClientKey(),
                sale_payme_id: payme_sale_id,
            })


            await paymePayInService.updatePaymentStatus({
                payment, identifiers: { paymentId, commonId, userId, amount: Number(amount) },
                query: { saveCard, contributionType, contributionSourceType }
            });

            return 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html';
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
