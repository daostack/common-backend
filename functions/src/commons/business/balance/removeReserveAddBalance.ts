import { commonsDb } from '../../db';
import { CommonsCollection } from '../../db/CommonsCollection';
import { ArgumentError, CommonError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { db } from '../../../settings';



interface RemoveReserveAddBalance {
    commonId: string
    amount: number
}


// When funds allocation was canceled (or failed) after it passed
export const removeReserveAddBalance = async (payload: RemoveReserveAddBalance) => {
    const { commonId, amount } = payload;

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount <= 0) throw new ArgumentError('amount', { payload });

    await db.runTransaction(async transaction => {
        const { balance, reservedBalance } = await commonsDb.transactional.get({ transaction, commonId }, true);

        if (reservedBalance - amount < 0) throw new CommonError("Cant have a negative reservedBalance", { payload })

        const update: Pick<Common, 'balance' | 'reservedBalance'> = {
            reservedBalance: reservedBalance - amount,
            balance: balance + amount
        };

        transaction.set(CommonsCollection.doc(commonId), update, { merge: true })

        logger.notice('removeReserveAddBalance', { payload, update })
    })

}
