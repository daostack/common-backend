import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInService } from '../../../services/payme/payIn'
import { getClientKey, md5Verification } from '../../../providers/payme/utils';
import { PAYME_STATUS } from '../../../../shared/enums/payme/STATUSES';
import { userDb } from '../../../../users/db';
import { Request, Response } from 'express';
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { ParsedUrlQuery } from 'querystring';
import { paymePayInProvider } from '../../../providers/payme/payIn';
import { runWithTransactionManager } from "../../../../util/dbutils/TransactionManager";
import { PaymentsLinksCollection } from "../../../../payments/db/payments/paymentLinks/PaymentLinksCollection";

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
export const updateBuyerTokenStatus = async (req: Request, res: Response) => {
    try {
        const { query } = req;

        return runWithTransactionManager(async (query, manager) => {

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

        const paymentLink = (await PaymentsLinksCollection.doc(cardId).get()).data()

        if (!paymentLink) {
            logger.error(`could not find pending transasction, discarding update`, { cardId })
            throw new NotFoundError(cardId, 'pending transasction')
        }

        const { userId } = paymentLink

        const { firstName, lastName } = await userDb.get(userId, true, manager)

        logger.notice(`found pending transaction! resolving...`, { cardId }, { userId })

        if (payme_status === PAYME_STATUS.ERROR) {
            throw new CommonError('Could not save card!')
        }

        const buyerToken = await paymePayInProvider.getBuyerToken({
            payme_client_key: await getClientKey(),
            payme_sale_id
        })

        await paymePayInService.updateBuyerTokenStatus(`${firstName} ${lastName}`, buyerToken, { userId, cardId }, manager);

        return res.status(301).redirect('https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html')
        }, query)
    } catch (e) {
        logger.error('An error occured updatePaymentStatus', { e, req })
        return res.status(500).send('An error occured')
    }
}

