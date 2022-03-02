import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { ITransferFundsRequest } from '../../../../shared/interfaces/payments/payme/ITransferFundsRequest';
import { IPaymeError } from '../../../../shared/interfaces/payments/payme/IPaymeError';
import { PaymentError } from '../../../../util/errors';


interface ITransferFundsArgs {
    fromSeller: string
    toSeller: string
    actualAmountFromInvoices: number
}

export const transferFunds = async ({ fromSeller, toSeller, actualAmountFromInvoices }: ITransferFundsArgs): Promise<true | IPaymeError> => {

    const seller = await paymePayOutProvider.getSellers({ seller_payme_id: [toSeller] })

    if (seller.items_count) {

        const [sellerPaymeObj] = seller.items;

        if (sellerPaymeObj.seller_wallets.ILS.wallet_releasable < actualAmountFromInvoices) {
            const body: ITransferFundsRequest = {
                payment: {
                    method: 'funds-transfer',
                    'origin_seller_id': fromSeller
                },
                currency: CURRENCIES.ILS,
                sale_price: actualAmountFromInvoices - sellerPaymeObj.seller_wallets.ILS.wallet_releasable,
                product_name: `Transfer between sellers`,
                seller_payme_id: toSeller
            }

            try {
                logger.notice('Trying to transfer funds', { fromSeller, toSeller, actualAmountFromInvoices })
                const res = await paymePayOutProvider.transferFunds(body);
                if (res?.errorCode || res?.data?.errorCode) return res

            } catch (e) {
                logger.error('Could not transfer funds!', { fromSeller, toSeller, actualAmountFromInvoices, response: e.data.response })
                return e.data.response as IPaymeError;
            }
        }

        return true;
    }

    throw new PaymentError('could not find seller! (transferFunds)', { toSeller })
}
