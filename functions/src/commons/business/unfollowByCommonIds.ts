import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { FeedItemFollowsSubcollection } from "../../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import { inboxItemDb } from "../../users/db/inbox";
import {
  whereOperation,
  TransactionManagerOperationConfig,
  NotFoundError,
} from "../../util";

export const unfollowByCommonIds = async (
  userId: string,
  commonIds: string[],
  dbConfig: TransactionManagerOperationConfig
) => {
  if (commonIds.length === 0) return;
  const feedItemFollowsDocs = await whereOperation(
    dbConfig,
    FeedItemFollowsSubcollection(userId).where("commonId", "in", commonIds)
  ).then((snapshot) => snapshot.docs);

  await Promise.all(
    feedItemFollowsDocs.map((feedItemFollow) =>
      inboxItemDb.delete(userId, feedItemFollow.id, dbConfig).catch((err) => {
        if (err instanceof NotFoundError) {
          return;
        }
        throw err;
      })
    )
  );

  await Promise.all(
    feedItemFollowsDocs.map((feedItemFollow) =>
      feedItemFollowsDb
        .deleteByDocument(feedItemFollow, dbConfig)
        .catch((err) => {
          if (err instanceof NotFoundError) {
            return;
          }
          throw err;
        })
    )
  );
};
