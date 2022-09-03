import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { CURRENCIES } from '../../../../shared/enums/CURRENCIES';
import { IWithdrawalRequest } from '../../../../shared/interfaces/payments/payme/IWithdrawalRequest';
import { sellerDb } from '../../../db/sellers';
import { NotFoundError } from '../../../../util/errors';
import { IPaymeError } from '../../../../shared/interfaces/payments/payme/IPaymeError';


export const withdrawBalance = async (userId: string): Promise<true | IPaymeError> => {

    const { paymeSellerId } = await sellerDb.get({ userId }, true);

    if (!paymeSellerId) throw new NotFoundError(`could not find seller for userId: ${userId}`);

    const body: IWithdrawalRequest = {
        payme_client_key: await getClientKey(),
        seller_payme_id: paymeSellerId,
        withdrawal_currency: CURRENCIES.ILS,
        language: 'en'
    }

    try {
        logger.notice('Trying to withdraw balance', { userId })
        await paymePayOutProvider.withdrawBalance(body);
    } catch (e) {

        const error = e as any

        logger.error('Could not withdraw balance!', { userId, response: error.data.response })
        return error.data.response as IPaymeError;
    }

    return true;
}
