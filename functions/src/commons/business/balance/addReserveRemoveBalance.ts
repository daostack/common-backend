import { commonsDb } from '../../db';
import { CommonsCollection } from '../../db/CommonsCollection';
import { ArgumentError, CommonError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { db } from '../../../settings';

interface AddReserveRemoveBalance {
    commonId: string
    amount: number
}


// When funds allocation proposal passed
export const addReserveRemoveBalance = async (payload: AddReserveRemoveBalance) => {
    const { commonId, amount } = payload;

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount <= 0) throw new ArgumentError('amount', { payload });

    await db.runTransaction(async transaction => {
        const { balance, reservedBalance } = await commonsDb.transactional.get({ transaction, commonId }, true);

        if (balance - amount < 0) throw new CommonError("Cant have a negative balance", { payload })

        const update: Pick<Common, 'balance' | 'reservedBalance'> = {
            reservedBalance: reservedBalance + amount,
            balance: balance - amount
        };

        transaction.set(CommonsCollection.doc(commonId), update, { merge: true })

        logger.notice('addReserveRemoveBalance', { payload, update })
    })

}
