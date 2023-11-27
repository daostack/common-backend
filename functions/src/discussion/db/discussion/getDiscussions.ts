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
  if (options.commonId) {
    const discussionQueries = await Promise.all([
      whereOperation(
        dbConfig,
        discussionCollection
          .where("commonId", "==", options.commonId)
          .where("isDeleted", "==", false)
      ),
      whereOperation(
        dbConfig,
        discussionCollection
          .where("linkedCommonIds", "array-contains", options.commonId)
          .where("isDeleted", "==", false)
      ),
    ]);
    return discussionQueries.flatMap((query) =>
      query.docs.map((doc) => doc.data())
    );
  }

  return (await whereOperation(dbConfig, discussionCollection)).docs.map((x) =>
    x.data()
  ) as Discussion[];
};
