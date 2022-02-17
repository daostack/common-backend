import { db } from "../../index";
import { COLLECTIONS } from "../../../shared/enums/COLLECTIONS";

import { addDeletedEntity } from "./addDeletedEntity";
import { IDeletedEntity } from "../types";

export const DeletionsCollection = db
  .collection(COLLECTIONS.Deleted)
  .withConverter<IDeletedEntity>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): IDeletedEntity {
      return snapshot.data() as IDeletedEntity;
    },

    toFirestore(
      object: IDeletedEntity | Partial<IDeletedEntity>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const deletedDb = {
  add: addDeletedEntity,
};
