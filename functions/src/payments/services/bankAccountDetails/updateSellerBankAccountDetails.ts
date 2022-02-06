import { sellerDb } from '../../db/sellers';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';

export const updateSellerBankAccountDetails = async (
    seller: Partial<ISeller>,
    userId: string
): Promise<Partial<ISeller>> => 
    await sellerDb.update(seller, userId);
