import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";
import { BaseEntity, CommonFlatTree } from "../../shared/interfaces";
import { DbFactory, DbOperationConfig } from "../../util";

export const CommmonFlatTreeCollection = db
  .collection(COLLECTIONS.CommonFlatTree)
  .withConverter<CommonFlatTree>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonFlatTree>
    ): CommonFlatTree {
      return snapshot.data();
    },

    toFirestore(object: any): FirebaseFirestore.DocumentData {
      return object;
    },
  });

const refGetter = (args: { id: string }) => {
  return CommmonFlatTreeCollection.doc(args.id);
};

const baseAdd = DbFactory.add(CommmonFlatTreeCollection);

export const commonFlatTreeDb = {
  get: DbFactory.get(refGetter),
  add(
    commonId: string,
    data: Omit<CommonFlatTree, keyof BaseEntity>,
    dbConfig: DbOperationConfig
  ) {
    const doc = {
      ...data,
      id: commonId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    return baseAdd(commonId, doc, dbConfig);
  },
  update: DbFactory.update(refGetter),
  delete: DbFactory.del(refGetter),
};
