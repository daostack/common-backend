import { commonsDb } from "../../db/common";
import { CommonsCollection } from "../../db/common/CommonsCollection";
import { ArgumentError } from "../../../util/errors";
import { Common } from "../../../shared/interfaces";
import { db } from "../../../settings";
import { Price } from "../../../shared/schemas";
import { CURRENCIES } from "../../../shared/enums";
import { DbOperationType } from "../../../util";
interface AddBalance {
  commonId: string;
  amount: Price;
}

// When money is contributed to the common
export const addBalance = async (payload: AddBalance) => {
  const { commonId, amount } = payload;

  if (!commonId) throw new ArgumentError("commonId", { payload });
  if (!amount || amount.amount <= 0)
    throw new ArgumentError("amount", { payload });

  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    const { balance, raised } = await commonsDb.get(commonId, true, dbConfig);

    const update: Pick<Common, "balance" | "raised"> = {
      raised: {
        amount: raised.amount + amount.amount,
        currency: CURRENCIES.ILS,
      },
      balance: {
        amount: balance.amount + amount.amount,
        currency: CURRENCIES.ILS,
      },
    };

    transaction.set(CommonsCollection.doc(commonId), update, { merge: true });

    logger.notice("addBalance", { payload, update });
  });
};
