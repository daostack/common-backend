import { Request, Response } from 'express';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { getClientKey, getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { redis } from "../../../../util/redis";
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { commonsDb } from '../../../../commons/db/common';
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { CONTRIBUTION_SOURCE_TYPE } from '../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE';
import { paymePayInProvider } from '../../../providers/payme/payIn';
import { PaymeDetails } from './updateBuyerTokenStatus';
import { ICreatePaymentPageRedisRecord } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPageRedisRecord';

// recieves updates from payme when creating an immediate charge payment page
export const updatePaymentStatus = async (req: Request, res: Response) => {
    try {
        const { query } = req;

        const {
            payme_transaction_id,
            payme_signature,
            payme_sale_id,
            payme_status,
            price: priceRawPayme,
            transaction_id: paymentId } = query as PaymeDetails;

        if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
            logger.error(`md5 verification failed, discarding update`, { paymentId }, query);
            throw new UnauthorizedError()
        };

        logger.notice(`Recieved payment update from PayMe`, { paymentId }, { ...query });

        const paymentRedis = await redis.getdel('payment-' + paymentId)

        if (!paymentRedis) throw new CommonError("Recieved update for payment that does not exist in REDIS...", { query, req })

        const { commonId, userId, price } = JSON.parse(paymentRedis) as ICreatePaymentPageRedisRecord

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
            logger.error(`Could not find common!`, { commonId, paymentId }, query);
            throw new UnauthorizedError()
        }

        logger.notice(`REDIS: found pending transaction! resolving...`, { commonId, paymentId, query })

        if (payme_status === PAYME_STATUS.ERROR) {
            throw new CommonError('Could not save card!')
        }

        const payment = await paymePayInProvider.getPayment({
            seller_payme_id: await getSellerStoreKey(),
            payme_client_key: await getClientKey(),
            sale_payme_id: payme_sale_id,
        })

        await paymePayInService.updatePaymentStatus({
            payment, identifiers: { paymentId, commonId, userId, amount: Number(price?.amount || priceRawPayme) },
            query: { saveCard, contributionType, contributionSourceType }
        });

        return res.status(301).redirect('https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html')
    } catch (e) {
        logger.error('An error occured updatePaymentStatus', { e, req })
        return res.status(500).send('An error occured')
    }
}
