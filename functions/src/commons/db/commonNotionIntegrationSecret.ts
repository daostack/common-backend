import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";
import {
  BaseEntity,
  CommonNotionIntegrationSecret,
} from "../../shared/interfaces";
import { DbFactory, DbOperationConfig } from "../../util";

export const CommonNotionIntegrationSecretCollection = db
  .collection(COLLECTIONS.CommonNotionIntegrationSecrets)
  .withConverter<CommonNotionIntegrationSecret>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonNotionIntegrationSecret>
    ): CommonNotionIntegrationSecret {
      return snapshot.data();
    },

    toFirestore(object: any): FirebaseFirestore.DocumentData {
      return object;
    },
  });

const baseAdd = DbFactory.add(CommonNotionIntegrationSecretCollection);

const refGetter = (args: { id: string }) => {
  return CommonNotionIntegrationSecretCollection.doc(args.id);
};

export const commonNotionIntegrationSecretDb = {
  get: DbFactory.get(refGetter),
  add(
    commonId: string,
    data: Omit<CommonNotionIntegrationSecret, keyof BaseEntity>,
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
