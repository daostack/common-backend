import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";
import { BaseEntity, CommonNotionIntegration } from "../../shared/interfaces";
import { DbFactory, DbOperationConfig } from "../../util";

export const CommonNotionIntegrationCollection = db
  .collection(COLLECTIONS.CommonNotionIntegrations)
  .withConverter<CommonNotionIntegration>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonNotionIntegration>
    ): CommonNotionIntegration {
      return snapshot.data();
    },

    toFirestore(object: any): FirebaseFirestore.DocumentData {
      return object;
    },
  });

const refGetter = (args: { id: string }) => {
  return CommonNotionIntegrationCollection.doc(args.id);
};

const baseAdd = DbFactory.add(CommonNotionIntegrationCollection);

export const commonNotionIntegrationDb = {
  get: DbFactory.get(refGetter),
  add(
    commonId: string,
    data: Omit<CommonNotionIntegration, keyof BaseEntity>,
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
