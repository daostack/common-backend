import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../db/sellers';
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';
import { NotFoundError } from '../../../../util/errors/NotFoundError';
import { SELLER_STATUSES } from '../../../../shared/enums/SELLER_STATUSES'

export const createSellerDraft = async (userId: string): Promise<ISeller> => {
    const bankAccountDetails = await BankAccountDetailsDb.get(userId);

    if (!bankAccountDetails) throw new NotFoundError(`{userId: ${userId}}`, 'bankAccountDetails');

    const existingSeller = await sellerDb.get({ userId }, false);

    if (!existingSeller) {
        const sellerDraft = {
            userId,
            bankAccountDetails,
            paymeSellerId: '',
            status: SELLER_STATUSES.DRAFT,
            warningCounter: 0,
            lastError: '',
        };

        return await sellerDb.add(sellerDraft);
    } else {
        logger.notice("[createSellerDraft] not created seller as it already exists", { userId })
    }
};
