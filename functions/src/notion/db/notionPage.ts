import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { BaseEntity, NotionPage } from "../../shared/interfaces";
import { DbFactory, DbOperationConfig } from "../../util";

export const NotionPageCollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.CommonNotionIntegrations)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.Pages)
    .withConverter<NotionPage>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<NotionPage>
      ): NotionPage {
        return snapshot.data();
      },

      toFirestore(object: any): FirebaseFirestore.DocumentData {
        return object;
      },
    });

const refGetter = (args: { commonId: string } & { id: string }) => {
  return NotionPageCollection(args.commonId).doc(args.id);
};

export const notionPageDb = {
  get: DbFactory.get(refGetter),
  add(
    idArgs: { commonId: string; id: string },
    data: Omit<NotionPage, keyof BaseEntity>,
    dbConfig: DbOperationConfig
  ) {
    const doc = {
      ...data,
      id: idArgs.id,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    const baseAdd = DbFactory.add(NotionPageCollection(idArgs.commonId));

    return baseAdd(idArgs.id, doc, dbConfig);
  },
  update: DbFactory.update(refGetter),
  delete: DbFactory.del(refGetter),
};
