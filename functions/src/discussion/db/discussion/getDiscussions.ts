import { Query } from "firebase-admin/firestore";
import { Discussion } from "../../../shared/interfaces";
import { discussionCollection } from "./discussionCollection";
import {
  DbOperationConfig,
  DbOperationType,
  whereOperation,
} from "../../../util";

interface IGetDiscussionsOptions {
  commonId?: string;
}

export const getDiscussions = async (
  options: IGetDiscussionsOptions,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<Discussion[]> => {
  let discussionsQuery: Query = discussionCollection;

  if (options.commonId) {
    discussionsQuery = discussionsQuery
      .where("commonId", "==", options.commonId)
      .where("isDeleted", "==", false);
  }

  return (await whereOperation(dbConfig, discussionsQuery)).docs.map((x) =>
    x.data()
  ) as Discussion[];
};
