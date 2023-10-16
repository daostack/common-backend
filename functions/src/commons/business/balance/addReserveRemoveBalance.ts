import { commonsDb } from "../../db/common";
import { CommonsCollection } from "../../db/common/CommonsCollection";
import { ArgumentError, CommonError } from "../../../util/errors";
import { Common } from "../../../shared/interfaces";
import { db } from "../../../settings";
import { Price } from "../../../shared/schemas";
import { CURRENCIES } from "../../../shared/enums";
import { DbOperationType } from "../../../util";

interface AddReserveRemoveBalance {
  commonId: string;
  amount: Price;
}

// When funds allocation proposal passed
export const addReserveRemoveBalance = async (
  payload: AddReserveRemoveBalance
) => {
  const { commonId, amount } = payload;

  if (!commonId) throw new ArgumentError("commonId", { payload });
  if (!amount || amount.amount <= 0)
    throw new ArgumentError("amount", { payload });

  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    const { balance, reservedBalance } = await commonsDb.get(
      commonId,
      true,
      dbConfig
    );

    if (balance.amount - amount.amount < 0)
      throw new CommonError("Cant have a negative balance", { payload });

    const update: Pick<Common, "balance" | "reservedBalance"> = {
      reservedBalance: {
        amount: reservedBalance.amount + amount.amount,
        currency: CURRENCIES.ILS,
      },
      balance: {
        amount: balance.amount - amount.amount,
        currency: CURRENCIES.ILS,
      },
    };

    transaction.set(CommonsCollection.doc(commonId), update, { merge: true });

    logger.notice("addReserveRemoveBalance", { payload, update });
  });
};
