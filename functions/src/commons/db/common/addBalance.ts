import { TransactionManager } from "../../../util/dbutils/TransactionManager";
import { Common, CURRENCIES } from "../../../shared";
import { get } from "./get";
import { CommonsCollection } from "./CommonsCollection";

/** atomic function to add balance to a common */
export const addBalance = async (commonId: string, amount: number, manager: TransactionManager) => {
  
  const { balance, raised } = await get(commonId, true, manager);

  const update: Pick<Common, 'balance' | 'raised'> = {
    raised: { amount: raised.amount + amount, currency: CURRENCIES.ILS },
    balance: { amount: balance.amount + amount, currency: CURRENCIES.ILS }
  };

  manager.set(CommonsCollection.doc(commonId), update, { merge: true })

}