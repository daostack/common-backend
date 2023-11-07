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

export const notionPageDb = (commonId: string) => {
  const parentCollection = NotionPageCollection(commonId);
  const baseAdd = DbFactory.add(parentCollection);

  return {
    get: DbFactory.get(parentCollection),
    add(
      pageId: string,
      data: Omit<NotionPage, keyof BaseEntity>,
      dbConfig: DbOperationConfig
    ) {
      const doc = {
        ...data,
        id: pageId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      return baseAdd(pageId, doc, dbConfig);
    },
    update: DbFactory.update(parentCollection),
    delete: DbFactory.del(parentCollection),
  };
};
