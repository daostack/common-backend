import { commonsDb } from '../../db';
import { CommonsCollection } from '../../db/CommonsCollection';
import { ArgumentError } from '../../../util/errors';
import { Common } from '../../../shared/interfaces/commons/Common';
import { db } from '../../../settings';
interface AddBalance {
    commonId: string
    amount: number
}


// When money is contributed to the common
export const addBalance = async (payload: AddBalance) => {
    const { commonId, amount } = payload;

    if (!commonId) throw new ArgumentError('commonId', { payload });
    if (!amount || amount <= 0) throw new ArgumentError('amount', { payload });

    await db.runTransaction(async transaction => {
        const { balance, raised } = await commonsDb.transactional.get({ transaction, commonId }, true);

        const update: Pick<Common, 'balance' | 'raised'> = {
            raised: raised + amount,
            balance: balance + amount
        };

        transaction.set(CommonsCollection.doc(commonId), update, { merge: true })

        logger.notice('addBalance', { payload, update })
    })
}
