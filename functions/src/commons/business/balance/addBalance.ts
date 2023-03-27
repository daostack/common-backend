import { commonsDb } from '../../db/common';
import { ArgumentError } from '../../../util/errors';
import { Price } from '../../../shared/schemas/price';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { CURRENCIES } from '../../../shared';

interface AddBalance {
    commonId: string
    amount: Price
}

// When money is contributed to the common
export const addBalance = async (payload: AddBalance, manager: TransactionManager) => {
    const { commonId, amount } = payload;

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount.amount <= 0) throw new ArgumentError('amount', { payload });
    if (amount.currency !== CURRENCIES.ILS) throw new Error('Currency must be ILS for now');

    await commonsDb.addBalance(commonId, amount.amount, manager)

    logger.notice('addBalance', { payload })
    
}
