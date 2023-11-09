import { commonsDb } from "../../commons/db/common";
import { createDiscussionService } from "../../discussion/services";
import { governanceDb } from "../../governance/db";
import { EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  CreateDiscussionPayload,
  IEvent,
  NotionPage,
} from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { notionPageDb } from "../db";

export const onNotionPageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.NOTION_PAGE_CREATED }
) => {
  const { objectIds = [] } = event;
  const [commonId, pageId] = objectIds;

  if (!commonId || !pageId) {
    return;
  }

  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const [common, page] = await Promise.all([
      commonsDb.get(commonId, true, dbConfig),
      notionPageDb.get({ commonId, id: pageId }, true, dbConfig),
    ]);
    await createDiscussion({ common, page }, dbConfig);
  });
};

async function createDiscussion(
  { common, page }: { common: Common; page: NotionPage },
  dbConfig: DbOperationConfig
) {
  if (page.link) return;
  const governance = await governanceDb.get(
    { commonId: common.id },
    false,
    dbConfig
  );
  const discussionPayload: CreateDiscussionPayload = {
    ownerId: common.founderId,
    commonId: common.id,
    files: [],
    images: [],
    circleVisibility: governance?.discussions.defaultVisibility
      ? [governance.discussions.defaultVisibility]
      : [],
    title: page.title,
    message: page.description,
    notion: {
      pageId: page.id,
    },
  };
  const discussion = await createDiscussionService(discussionPayload, dbConfig);
  await notionPageDb.update(
    { id: page.id, commonId: common.id },
    { link: { type: "discussion", discussionId: discussion.id } },
    dbConfig
  );
}
