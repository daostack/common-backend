import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { IWithdrawalRequest } from '../../../../shared/interfaces/payments/payme/IWithdrawalRequest';
import { sellerDb } from '../../../db/sellers';
import { NotFoundError } from 'functions/src/util/errors';

interface IWithdrawalError {
    status_code: number
    status_error_details: string
    status_additional_info: string
    status_error_code: string
}

export const withdrawBalance = async (userId): Promise<true | IWithdrawalError> => {

    const { paymeSellerId } = await sellerDb.get(userId);

    if (!paymeSellerId) throw new NotFoundError(`could not find seller for userId: ${userId}`);

    const body: IWithdrawalRequest = {
        payme_client_key: await getClientKey(),
        seller_payme_id: paymeSellerId,
        withdrawal_currency: CURRENCIES.ILS,
        language: 'en'
    }

    let res;

    try {
        logger.notice('Trying to withdraw funds', { userId })
        res = await paymePayOutProvider.withdrawBalance(body);
    } catch (e) {
        logger.error('Could not withdraw balance!', { userId, response: e.data.response })
        return e.data.response as IWithdrawalError;
    }

    return true;
}
