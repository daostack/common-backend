import { Discussion } from "../../shared/interfaces";
import { DbOperationConfig, isDefined } from "../../util";
import { commonFeedDb } from "../db/commonFeed";

export async function getDiscussionFeedItems(
  discussion: Discussion,
  dbConfig: DbOperationConfig
) {
  const feedItems = await Promise.all(
    [discussion.commonId, ...discussion.linkedCommonIds].map(
      async (commonId) => {
        const feedItem = await commonFeedDb.get(
          { id: discussion.proposalId || discussion.id, commonId },
          false,
          dbConfig
        );
        if (!feedItem) return;
        return [feedItem, commonId] as const;
      }
    )
  );
  return feedItems.filter(isDefined);
}
