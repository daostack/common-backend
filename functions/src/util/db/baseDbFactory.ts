import {
  CollectionReference,
  DocumentData,
  UpdateData,
} from "firebase-admin/firestore";
import { ArgumentError, NotFoundError } from "../errors";
import {
  DbOperationConfig,
  deleteOperation,
  getOperation,
  setOperation,
  updateOperation,
} from "./operations";

export function get<TData extends DocumentData>(
  collection: CollectionReference<TData>
) {
  async function get(
    documentId: string,
    throws: true,
    dbConfig: DbOperationConfig
  ): Promise<TData | never>;
  async function get(
    documentId: string,
    throws: false,
    dbConfig: DbOperationConfig
  ): Promise<TData | undefined>;
  async function get(
    documentId: string,
    throws: boolean,
    dbConfig: DbOperationConfig
  ) {
    if (!documentId) throw new ArgumentError("id", documentId);

    const doc = await getOperation(dbConfig, collection.doc(documentId));

    if (throws === true) {
      if (doc.exists) return doc.data();
      else throw new NotFoundError(documentId, collection.path);
    }

    return doc?.data();
  }

  return get;
}

export function add<TData extends DocumentData>(
  collection: CollectionReference<TData>
) {
  async function add(id: string, data: TData, dbConfig: DbOperationConfig) {
    await setOperation(dbConfig, collection.doc(id), data);
    return data;
  }

  return add;
}

export function update<TData extends DocumentData>(
  collection: CollectionReference<TData>
) {
  async function update(
    id: string,
    data: UpdateData<TData>,
    dbConfig: DbOperationConfig
  ) {
    await updateOperation(dbConfig, collection.doc(id), data);
    return data;
  }

  return update;
}

export function del<TData extends DocumentData>(
  collection: CollectionReference<TData>
) {
  async function deleteDoc(id: string, dbConfig: DbOperationConfig) {
    await deleteOperation(dbConfig, collection.doc(id));
  }

  return deleteDoc;
}
