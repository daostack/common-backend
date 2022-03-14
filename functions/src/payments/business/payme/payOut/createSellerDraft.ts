import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../db/sellers';
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';
import { NotFoundError } from '../../../../util/errors/NotFoundError';

export const createSellerDraft = async (userId: string): Promise<ISeller> => {
    const bankAccountDetails = await BankAccountDetailsDb.get(userId);

    if (!bankAccountDetails) throw new NotFoundError(`{userId: ${userId}}`, 'bankAccountDetails');

    try {
        const existingSeller = sellerDb.get({ userId });

        if (!existingSeller) {
            const sellerDraft = {
                userId,
                bankAccountDetails,
                paymeSellerId: '',
                status: 'draft',
                lastError: '',
            };

            return await sellerDb.add(sellerDraft);
        }

    } catch (e) {

        logger.error("seller already exists", { userId })
    }


};
