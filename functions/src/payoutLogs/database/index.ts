import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

import { addPayoutLog } from './addPayoutLog';
import { IPayoutLog } from '../../shared/interfaces/IPayoutLog';

export const PayoutLogCollection = db.collection(COLLECTIONS.PayoutLogs)
  .withConverter<IPayoutLog>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayoutLog {
      return snapshot.data() as IPayoutLog;
    },
    toFirestore(object: IPayoutLog | Partial<IPayoutLog>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const payoutLogDb = {
  add: addPayoutLog,
};
