import { commonsDb } from "../../db/common";
import { CommonsCollection } from "../../db/common/CommonsCollection";
import { ArgumentError } from "../../../util/errors";
import { Common } from "../../../shared/interfaces";
import { db } from "../../../settings";
import { Price } from "../../../shared/schemas";
import { CURRENCIES } from "../../../shared/enums";
import { DbOperationType } from "../../../util";

interface RemoveBalance {
  commonId: string;
  amount: Price;
}

// When money is removed from common directly (i.e subcommon to parent common)
export const removeBalance = async (payload: RemoveBalance) => {
  const { commonId, amount } = payload;

  if (!commonId) throw new ArgumentError("commonId", { payload });
  if (!amount || amount.amount <= 0)
    throw new ArgumentError("amount", { payload });

  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    const { balance } = await commonsDb.get(commonId, true, dbConfig);

    const update: Pick<Common, "balance"> = {
      balance: {
        amount: balance.amount - amount.amount,
        currency: CURRENCIES.ILS,
      },
    };

    transaction.set(CommonsCollection.doc(commonId), update, { merge: true });

    logger.notice("removeBalance", { payload, update });
  });
};
