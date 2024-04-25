import { isNil } from "lodash";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  DiscussionMessageOwnerType,
  FeedObjectTypes,
  IEvent,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import {
  DbOperationType,
  createEvent,
  isDefined,
  runManagerTransaction,
} from "../../util";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { userDb } from "../../users/db";
import { discussionMessageDb } from "../../discussion/db";
import { v4 } from "uuid";
import { getUserDisplayName } from "../../util/user";
import { removeNotionIntegration } from "../services/removeNotionIntegration";

export const onCommonDeactivated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_DEACTIVATED }
) => {
  const { objectId: commonId } = event;

  if (isNil(commonId)) return;

  const common = await commonsDb.get(commonId, false);
  if (!common) return;

  await deleteParentProjectFeedItem(common);
  await createProjectDeletedSystemMessage(common, event.userId);
  if (common.notion) {
    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      await removeNotionIntegration({ commonId: common.id }, dbConfig);
    });
  }
};

async function deleteParentProjectFeedItem(common: Common) {
  const parentCommonId = common?.directParent?.commonId;

  if (!parentCommonId) return;

  const projectFeedItem = await commonFeedDb.get(
    {
      id: common.id,
      commonId: parentCommonId,
      type: FeedObjectTypes.Project,
    },
    false
  );

  if (!projectFeedItem) return;

  await commonFeedDb.delete(
    projectFeedItem.data.id,
    parentCommonId,
    projectFeedItem.data.type
  );

  await createEvent({
    type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
    objectIds: [parentCommonId, projectFeedItem.id],
    data: {
      sourceAction: "unlink",
    },
  });
}

async function createProjectDeletedSystemMessage(
  common: Common,
  userDeleting?: string
) {
  const parentCommonId = common?.directParent?.commonId;

  if (!parentCommonId) return;

  const parentCommon = await commonsDb.get(parentCommonId, false);
  if (!parentCommon) return;

  const generalDiscussion = await discussionCollection
    .where("commonId", "==", parentCommonId)
    .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
    .get();

  if (!generalDiscussion.empty) {
    const discussion = generalDiscussion.docs[0].data();

    const user = userDeleting
      ? await userDb.get(userDeleting, false)
      : undefined;

    const userName = getUserDisplayName(user);

    const title = `The ${common.name} space`;
    const text = [
      {
        type: "paragraph",
        children: [
          { text: `${title} was deleted by ` },
          {
            type: "mention",
            displayName: userName,
            userId: userDeleting,
            children: [{ text: "" }],
          },
        ],
      },
    ];

    await discussionMessageDb.addDiscussionMessage({
      commonId: parentCommonId,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: [userDeleting].filter(isDefined),
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.CommonDeleted,
      systemMessageData: {
        commonId: common.id,
        commonType: "space",
        userId: userDeleting,
      },
      id: v4(),
      hasUncheckedItems: false,
    });
  }
}
