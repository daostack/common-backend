import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { ITransferFundsRequest } from '../../../../shared/interfaces/payments/payme/ITransferFundsRequest';
import { IPaymeError } from '../../../../shared/interfaces/payments/payme/IPaymeError';

interface ITransferFundsArgs {
    fromSeller: string
    toSeller: string
    amount: number
}

export const withdrawBalance = async ({ fromSeller, toSeller, amount }: ITransferFundsArgs): Promise<true | IPaymeError> => {

    const body: ITransferFundsRequest = {
        payment: {
            method: 'funds-transfer',
            'origin_seller_id': fromSeller
        },
        currency: CURRENCIES.ILS,
        sale_price: amount,
        product_name: `Transfer between sellers`,
        seller_payme_id: toSeller
    }

    let res;

    try {
        logger.notice('Trying to transfer funds', { fromSeller, toSeller, amount })
        res = await paymePayOutProvider.transferFunds(body);
    } catch (e) {
        logger.error('Could not transfer funds!', { fromSeller, toSeller, amount, response: e.data.response })
        return e.data.response as IPaymeError;
    }

    return true;
}
