import { responseExecutor } from '../../../../util';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { getClientKey, getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { userDb } from '../../../../users/db';
import { ICreatePaymentPageRedisRecord } from 'src/shared/interfaces/payments/payme/ICreatePaymentPageRedisRecord';
import { NextFunction, Request, Response } from 'express';
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { ParsedUrlQuery } from 'querystring';
import { paymePayInProvider } from '../../../providers/payme/payIn';


export interface PaymeDetails extends ParsedUrlQuery {
    payme_status: PAYME_STATUS
    payme_signature: string
    payme_sale_id: string
    payme_transaction_id: string
    price: string
    currency: CURRENCIES
    transaction_id: string
    is_token_sale: string
}


// Function to recieve updates from PayMe - about buyer token creations, not charging
// transaction_id is the cardId
export const updateBuyerTokenStatus = async (req: Request, res: Response, next: NextFunction) =>

    await responseExecutor(
        async () => {
            const { query } = req;

            const {
                payme_transaction_id,
                payme_signature,
                payme_sale_id,
                payme_status,
                transaction_id: cardId } = query as PaymeDetails;

            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`md5 verification failed, discarding update`, { cardId }, query);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved update from PayMe`, { cardId }, { ...query });

            const dataString = await redis.getdel('card-' + cardId)

            if (!dataString) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { cardId })
                throw new NotFoundError(cardId, 'pending transasction')
            }

            const data: ICreatePaymentPageRedisRecord = JSON.parse(dataString)
            const userId = data.userId

            if (!await userDb.get(userId, false)) {
                logger.error(`Could not find user!`, { cardId, userId }, query);
                throw new UnauthorizedError()
            }

            logger.notice(`REDIS: found pending transaction! resolving...`, { cardId }, { userId })

            if (payme_status === PAYME_STATUS.ERROR) {
                throw new CommonError('Could not save card!')
            }

            const buyerToken = await paymePayInProvider.getBuyerToken({
                payme_client_key: await getClientKey(),
                payme_sale_id
            })

            const payment = await paymePayInProvider.getPayment({
                seller_payme_id: await getSellerStoreKey(),
                payme_client_key: await getClientKey(),
                sale_payme_id: payme_sale_id,
            })

            await paymePayInService.updateBuyerTokenStatus(payment.sale_buyer_details.buyer_name, buyerToken, { userId, cardId });

            return 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html';
        },
        {
            req,
            res,
            next,
            successMessage: `OK!`
        }
    );
