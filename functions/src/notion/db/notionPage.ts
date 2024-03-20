import { DocumentSnapshot } from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { NotionPage } from "../../shared/interfaces";
import {
  AnyTransactionOperationConfig,
  DbFactory,
  DbOperationConfig,
  deleteOperation,
} from "../../util";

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

const refGetter = async (args: { commonId: string; id: string }) => {
  const ref = NotionPageCollection(args.commonId).doc(args.id);
  return ref;
};

type RefGetterArgs = Parameters<typeof refGetter>[0];

export const notionPageDb = {
  get: DbFactory.get(refGetter),
  async add(
    { commonId, id }: { commonId: string; id: string },
    data: NotionPage,
    dbConfig: DbOperationConfig
  ) {
    const parentCollection = NotionPageCollection(commonId);
    const baseAdd = DbFactory.add(parentCollection);
    return baseAdd(id, data, dbConfig);
  },
  delete: async (
    args: RefGetterArgs | { doc: DocumentSnapshot<NotionPage> },
    dbConfig: DbOperationConfig
  ) => {
    const ref = "doc" in args ? args.doc.ref : await refGetter(args);
    await deleteOperation(dbConfig, ref);
  },
};
