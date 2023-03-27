import { commonsDb } from '../../db/common';
import { CommonsCollection } from '../../db/common/CommonsCollection';
import { ArgumentError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { Price } from '../../../shared/schemas/price';
import { CURRENCIES } from '../../../shared/enums/CURRENCIES';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

interface RemoveBalance {
    commonId: string
    amount: Price
}


// When money is removed from common directly (i.e subcommon to parent common)
export const removeBalance = async (payload: RemoveBalance, manager: TransactionManager) => {
    const { commonId, amount } = payload;

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount.amount <= 0) throw new ArgumentError('amount', { payload });

    const { balance } = await commonsDb.get(commonId, true, manager);

    const update: Pick<Common, 'balance'> = {
        balance: { amount: balance.amount - amount.amount, currency: CURRENCIES.ILS }
    };

    manager.set(CommonsCollection.doc(commonId), update, { merge: true })

    logger.notice('removeBalance', { payload, update })
    
}
