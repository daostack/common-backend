import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { ITransferFundsRequest } from '../../../../shared/interfaces/payments/payme/ITransferFundsRequest';
import { IPaymeError } from '../../../../shared/interfaces/payments/payme/IPaymeError';
import { PaymentError } from '../../../../util/errors';


interface ITransferFundsArgs {
    fromSeller: string
    toSeller: string
    totalInvoicesAmount: number
}

export const transferFunds = async ({ fromSeller: fromSellerId, toSeller: toSellerId, totalInvoicesAmount }: ITransferFundsArgs): Promise<true | IPaymeError> => {

    const fromSeller = await paymePayOutProvider.getSellers({ seller_payme_id: [fromSellerId] })
    const toSeller = await paymePayOutProvider.getSellers({ seller_payme_id: [toSellerId] })

    if (toSeller.items_count && fromSeller.items_count) {

        const fromSellerFullName = `${fromSeller.items[0].seller_personal_details.seller_first_name} ${fromSeller.items[0].seller_personal_details.seller_last_name}`
        const toSellerFullName = `${toSeller.items[0].seller_personal_details.seller_first_name} ${toSeller.items[0].seller_personal_details.seller_last_name}`

        const body: ITransferFundsRequest = {
            payment: {
                method: 'funds-transfer',
                'origin_seller_id': fromSellerId
            },
            currency: CURRENCIES.ILS,
            sale_price: totalInvoicesAmount,
            product_name: `Transfer from ${fromSellerFullName} to ${toSellerFullName}`,
            seller_payme_id: toSellerId
        }

        try {
            logger.notice('Trying to transfer funds', { fromSellerId, toSellerId, totalInvoicesAmount })
            const res = await paymePayOutProvider.transferFunds(body);
            if (res?.errorCode || res?.data?.errorCode) return res

        } catch (e) {
            const error = e as any

            logger.error('Could not transfer funds!', { fromSellerId, toSellerId, totalInvoicesAmount, response: error.data.response })
            return error.data.response as IPaymeError;
        }

        return true;
    }

    throw new PaymentError('could not find seller! (transferFunds)', { toSellerId })
}
