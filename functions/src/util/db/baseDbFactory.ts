import {
  CollectionReference,
  DocumentData,
  DocumentReference,
  UpdateData,
} from "firebase-admin/firestore";
import { NotFoundError } from "../errors";
import {
  DbOperationConfig,
  deleteOperation,
  getOperation,
  setOperation,
  updateOperation,
} from "./operations";

export function get<TData extends DocumentData, TGetterArgs>(
  refGetter: (
    args: TGetterArgs
  ) => Promise<DocumentReference<TData>> | DocumentReference<TData>
) {
  async function get(
    args: TGetterArgs,
    throws: true,
    dbConfig: DbOperationConfig
  ): Promise<TData | never>;
  async function get(
    args: TGetterArgs,
    throws: false,
    dbConfig: DbOperationConfig
  ): Promise<TData | undefined>;
  async function get(
    args: TGetterArgs,
    throws: boolean,
    dbConfig: DbOperationConfig
  ) {
    let ref: DocumentReference<TData>;
    try {
      ref = await refGetter(args);
    } catch (err) {
      if (err instanceof NotFoundError) {
        if (throws === true) throw err;
        return undefined;
      }
      throw err;
    }
    const doc = await getOperation(dbConfig, ref);

    if (throws === true) {
      if (doc.exists) return doc.data();
      else throw new NotFoundError(ref.id, ref.parent.path);
    }

    return doc?.data();
  }

  return get;
}

export function add<TData extends DocumentData>(
  collection: CollectionReference<TData>
) {
  async function add(id: string, data: TData, dbConfig: DbOperationConfig) {
    const ref = collection.doc(id);
    await setOperation(dbConfig, ref, data);
    return data;
  }

  return add;
}

export function update<TData extends DocumentData, TGetterArgs>(
  refGetter: (
    args: TGetterArgs
  ) => Promise<DocumentReference<TData>> | DocumentReference<TData>
) {
  async function update(
    args: TGetterArgs,
    data: UpdateData<TData>,
    dbConfig: DbOperationConfig
  ) {
    const ref = await refGetter(args);
    await updateOperation(dbConfig, ref, data);
    return data;
  }

  return update;
}

export function del<TData extends DocumentData, TGetterArgs>(
  refGetter: (
    args: TGetterArgs
  ) => Promise<DocumentReference<TData>> | DocumentReference<TData>
) {
  async function deleteDoc(args: TGetterArgs, dbConfig: DbOperationConfig) {
    const ref = await refGetter(args);
    await deleteOperation(dbConfig, ref);
    return ref;
  }

  return deleteDoc;
}
