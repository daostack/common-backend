import { db } from "../../util";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";

import { addCommon } from "./addCommon";
import { getCommon, getCommonTransactional } from "./getCommon";
import { getCommons } from "./getCommons";
import { searchCommons } from "./searchCommons";
import { updateCommon } from "./updateCommon";
import { deleteCommonFromDatabase } from "./deleteCommon";
import { ICommon } from "../../shared/interfaces/ICommon";

export const CommonsCollection = db
  .collection(COLLECTIONS.Commons)
  .withConverter<ICommon>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICommon {
      return snapshot.data() as ICommon;
    },
    toFirestore(
      object: ICommon | Partial<ICommon>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const commonDb = {
  add: addCommon,
  get: getCommon,
  getMany: getCommons,
  search: searchCommons,
  update: updateCommon,
  delete: deleteCommonFromDatabase,

  transactional: {
    get: getCommonTransactional,
  },
};
