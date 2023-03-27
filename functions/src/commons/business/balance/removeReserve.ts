import { commonsDb } from '../../db/common';
import { ArgumentError, CommonError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { Price } from '../../../shared/schemas/price';
import { CURRENCIES } from '../../../shared/enums/CURRENCIES';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


interface RemoveReserve {
    commonId: string
    amount: Price
}


// When funds allocation proposal was completed
export const removeReserve = async (payload: RemoveReserve, manager: TransactionManager) => {
    const { commonId, amount } = payload

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount.amount <= 0) throw new ArgumentError('amount', { payload });

    const { reservedBalance } = await commonsDb.get(commonId, true, manager);

    if (reservedBalance.amount - amount.amount < 0) throw new CommonError("Cant have a negative reservedBalance", { payload })

    const update: Pick<Common, 'reservedBalance'> = {
        reservedBalance: { amount: reservedBalance.amount - amount.amount, currency: CURRENCIES.ILS },
    };

    commonsDb.updateReserves(update, commonId, manager);
    
    logger.notice('removeReserve', { payload, update })
    
}
