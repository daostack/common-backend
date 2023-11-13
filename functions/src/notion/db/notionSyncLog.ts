import {
  DocumentReference,
  DocumentSnapshot,
  Timestamp,
} from "firebase-admin/firestore";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import {
  BaseEntity,
  NotionSyncLog,
  NotionSyncLogIndex,
} from "../../shared/interfaces";
import {
  AlreadyExistsError,
  AnyTransactionOperationConfig,
  DbFactory,
  DbOperationConfig,
  NotFoundError,
  TransactionManagerOperationConfig,
  deleteOperation,
  getOperation,
} from "../../util";
import type { RequireAtLeastOne } from "type-fest";

export const NotionSyncLogCollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.CommonNotionIntegrations)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.SyncLogs)
    .withConverter<NotionSyncLog>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<NotionSyncLog>
      ): NotionSyncLog {
        return snapshot.data();
      },

      toFirestore(object: any): FirebaseFirestore.DocumentData {
        return object;
      },
    });

export const NotionSyncLogPageIndexCollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.CommonNotionIntegrations)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.SyncLogsPageIndex)
    .withConverter<NotionSyncLogIndex>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<NotionSyncLogIndex>
      ): NotionSyncLogIndex {
        return snapshot.data();
      },

      toFirestore(object: any): FirebaseFirestore.DocumentData {
        return object;
      },
    });

export const NotionSyncLogDiscussionIndexCollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.CommonNotionIntegrations)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.SyncLogsDiscussionIndex)
    .withConverter<NotionSyncLogIndex>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<NotionSyncLogIndex>
      ): NotionSyncLogIndex {
        return snapshot.data();
      },

      toFirestore(object: any): FirebaseFirestore.DocumentData {
        return object;
      },
    });

const pageIndexRefGetter = (args: { commonId: string; pageId: string }) => {
  return NotionSyncLogPageIndexCollection(args.commonId).doc(args.pageId);
};

const discussionIndexRefGetter = (args: {
  commonId: string;
  discussionId: string;
}) => {
  return NotionSyncLogDiscussionIndexCollection(args.commonId).doc(
    args.discussionId
  );
};

export const notionSyncLogPageIndexDb = {
  get: DbFactory.get(pageIndexRefGetter),
  add(
    { commonId, pageId }: { commonId: string; pageId: string },
    data: NotionSyncLogIndex,
    dbConfig: DbOperationConfig
  ) {
    const parentCollection = NotionSyncLogPageIndexCollection(commonId);
    const baseAdd = DbFactory.add(parentCollection);
    return baseAdd(pageId, data, dbConfig);
  },
  delete: DbFactory.del(pageIndexRefGetter),
};

export const notionSyncLogDiscussionIndexDb = {
  get: DbFactory.get(discussionIndexRefGetter),
  add(
    { commonId, discussionId }: { commonId: string; discussionId: string },
    data: NotionSyncLogIndex,
    dbConfig: DbOperationConfig
  ) {
    const parentCollection = NotionSyncLogDiscussionIndexCollection(commonId);
    const baseAdd = DbFactory.add(parentCollection);
    return baseAdd(discussionId, data, dbConfig);
  },
  delete: DbFactory.del(discussionIndexRefGetter),
};

const refGetter = async (
  args: { commonId: string } & (
    | { id: string }
    | (RequireAtLeastOne<{ pageId: string; discussionId: string }> & {
        dbConfig: TransactionManagerOperationConfig;
      })
  )
) => {
  const notionSyncLogCollection = NotionSyncLogCollection(args.commonId);
  if ("id" in args) {
    return notionSyncLogCollection.doc(args.id);
  }
  let ref: DocumentReference<NotionSyncLog> | undefined = undefined;
  if (!ref && args.pageId) {
    const pageIndex = await notionSyncLogPageIndexDb.get(
      { commonId: args.commonId, pageId: args.pageId },
      false,
      args.dbConfig
    );
    if (pageIndex) {
      ref = notionSyncLogCollection.doc(pageIndex.id);
    }
  }
  if (!ref && args.discussionId) {
    const discussionIndex = await notionSyncLogDiscussionIndexDb.get(
      { commonId: args.commonId, discussionId: args.discussionId },
      false,
      args.dbConfig
    );
    if (discussionIndex) {
      ref = notionSyncLogCollection.doc(discussionIndex.id);
    }
  }
  if (!ref && args.pageId) {
    ref = (
      await notionSyncLogCollection.where("pageId", "==", args.pageId).get()
    ).docs[0]?.ref;
  }

  if (!ref && args.discussionId) {
    ref = (
      await notionSyncLogCollection
        .where("discussionId", "==", args.discussionId)
        .get()
    ).docs[0]?.ref;
  }

  if (!ref) {
    throw new NotFoundError(
      `PageId: ${args.pageId} DiscussionId: ${args.discussionId}`,
      notionSyncLogCollection.path
    );
  }

  return ref;
};

type RefGetterArgs = Parameters<typeof refGetter>[0];

export const notionSyncLogDb = {
  get: DbFactory.get(refGetter),
  async add(
    { commonId, id }: { commonId: string; id: string },
    data: Omit<NotionSyncLog, keyof BaseEntity>,
    dbConfig: AnyTransactionOperationConfig
  ) {
    const parentCollection = NotionSyncLogCollection(commonId);
    const baseAdd = DbFactory.add(parentCollection);
    const existingPageIndex = data.notionPageId
      ? await notionSyncLogPageIndexDb.get(
          { commonId, pageId: data.notionPageId },
          false,
          dbConfig
        )
      : undefined;
    if (existingPageIndex) {
      throw new AlreadyExistsError("NotionSyncLog");
    }
    const existingDiscussionIndex = data.discussionId
      ? await notionSyncLogDiscussionIndexDb.get(
          { commonId, discussionId: data.discussionId },
          false,
          dbConfig
        )
      : undefined;
    if (existingDiscussionIndex) {
      throw new AlreadyExistsError("NotionSyncLog");
    }

    if (data.notionPageId) {
      await notionSyncLogPageIndexDb.add(
        { commonId, pageId: data.notionPageId },
        { id },
        dbConfig
      );
    }

    if (data.discussionId) {
      await notionSyncLogDiscussionIndexDb.add(
        { commonId, discussionId: data.discussionId },
        { id },
        dbConfig
      );
    }

    const doc = {
      ...data,
      id,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    return baseAdd(id, doc, dbConfig);
  },
  update: DbFactory.update<
    Omit<NotionSyncLog, "id" | "createdAt">,
    RefGetterArgs
  >(refGetter),
  delete: async (
    args: RefGetterArgs | { doc: DocumentSnapshot<NotionSyncLog> },
    dbConfig: AnyTransactionOperationConfig
  ) => {
    const doc =
      "doc" in args
        ? args.doc
        : await getOperation(dbConfig, await refGetter(args));
    const log = doc.data();
    await deleteOperation(dbConfig, doc.ref);
    const commonId = doc.ref.parent.parent?.id;
    if (log?.notionPageId && commonId) {
      await notionSyncLogPageIndexDb.delete(
        { commonId, pageId: log.notionPageId },
        dbConfig
      );
    }
    if (log?.discussionId && commonId) {
      await notionSyncLogDiscussionIndexDb.delete(
        { commonId, discussionId: log.discussionId },
        dbConfig
      );
    }
  },
};
