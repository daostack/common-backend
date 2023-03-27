import { Request, Response } from 'express';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { getClientKey, getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { paymePayInProvider } from '../../../providers/payme/payIn';
import { PaymeDetails } from './updateBuyerTokenStatus';
import { runWithTransactionManager } from '../../../../util/dbutils/TransactionManager';
import { PaymentsLinksCollection } from '../../../../payments/db/payments/paymentLinks/PaymentLinksCollection';
import { CONTRIBUTION, CONTRIBUTION_SOURCE_TYPE } from '../../../../shared';

// recieves updates from payme when creating an immediate charge payment page
export const updatePaymentStatus = async (req: Request, res: Response) => {
    try {
        const { query } = req;

        return runWithTransactionManager(async (query, manager) => {
            const {
                payme_transaction_id,
                payme_signature,
                payme_sale_id,
                price: priceRawPayme,
                transaction_id: paymentId } = query as PaymeDetails;
    
            if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
                logger.error(`md5 verification failed, discarding update`, { paymentId }, query);
                throw new UnauthorizedError()
            };

            logger.notice(`Recieved payment update from PayMe`, { paymentId }, { ...query });

            const paymentLink = (await PaymentsLinksCollection.doc(paymentId).get()).data()

            if (!paymentLink) throw new CommonError("Recieved update for payment that does not exist...", { query, req })

            const { commonId, userId, price } = paymentLink

            const { saveCard, contributionType, contributionSourceType } = query as {
                saveCard: string,
                contributionType: CONTRIBUTION,
                contributionSourceType: CONTRIBUTION_SOURCE_TYPE
            }

            if (!commonId) {
                logger.error(`REDIS: could not find pending transasction, discarding update`, { paymentId, commonId })
                throw new NotFoundError(paymentId, 'pending transasction')
            }

            if (!commonId) {
                logger.error(`could not find pending transasction, discarding update`, { paymentId, commonId })
                throw new NotFoundError(paymentId, 'pending transasction')
            }

                logger.notice(`REDIS: found pending transaction! resolving...`, { commonId, paymentId, query })

            logger.notice(`found pending transaction! resolving...`, { commonId, paymentId, query })

            const payment = await paymePayInProvider.getPayment({
                seller_payme_id: await getSellerStoreKey(),
                payme_client_key: await getClientKey(),
                sale_payme_id: payme_sale_id,
            })

            await paymePayInService.updatePaymentStatus({
                payment, identifiers: { paymentId, commonId, userId, amount: Number(price?.amount || priceRawPayme) },
                query: { saveCard, contributionType, contributionSourceType }
            }, manager);

            return res.status(301).redirect('https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html')
        }, query);
    } catch (e) {
        logger.error('An error occured updatePaymentStatus', { e, req })
        return res.status(500).send('An error occured')
    }
}
