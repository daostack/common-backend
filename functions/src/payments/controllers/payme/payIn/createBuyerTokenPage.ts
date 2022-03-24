import { baseUrl } from '../../../../settings';
import { responseExecutor } from '../../../../util';
import { ArgumentError } from '../../../../util/errors';
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { paymePayInService } from '../../../services/payme/payIn';
import { ICreatePaymentPage } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPage';
import { SALE_TYPES } from '../../../../shared/enums/payme/SALE_TYPES';

interface ICreateBuyerTokenPage {
    cardId: string;
    updateCard?: boolean;
}

// Endpoint to create a buyer token for given credit card details - no charge
export const createBuyerTokenPage = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const {
                cardId,
                updateCard = false,
            } = req.body as ICreateBuyerTokenPage;

            if (!cardId || typeof cardId !== 'string') throw new ArgumentError('cardId', { cardId });

            const { user: { uid: userId } } = req;

            const body: ICreatePaymentPage = {
                transaction_id: cardId,
                sale_type: SALE_TYPES.TOKEN,
                sale_price: 500,
                buyer_perform_validation: true,
                product_name: 'Save card details',
                seller_payme_id: await getSellerStoreKey(),
                sale_callback_url: `${baseUrl}/payments/payme/payin/update-buyer-token-status?updateCard=${Number(updateCard)}`,
                sale_return_url: 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html'
            }

            logger.notice(`Creating a buyer token creation page`, { userId }, { ...body });

            const link = await paymePayInService.createBuyerTokenPage(body, { userId, cardId });

            return { link, cardId }
        },
        {
            req,
            res,
            next,
            successMessage: `Created a buyer token generation page`
        }
    );
