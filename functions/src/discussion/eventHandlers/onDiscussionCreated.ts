import { v4 } from "uuid";
import { commonsDb } from "../../commons/db/common";
import { governanceDb } from "../../governance/db";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";
import { EVENT_TYPES } from "../../shared/enums";
import {
  Discussion,
  DiscussionMessageOwnerType,
  IEvent,
  SystemDiscussionMessageType,
} from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { countDiscussions } from "../business/discussion/countDiscussions";
import { discussionDb, discussionMessageDb } from "../db";
import { userDb } from "../../users/db";

export const onDiscussionCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.DISCUSSION_CREATED }
) => {
  if (!event.objectId) return;
  const discussion = await discussionDb.unsafe_getDiscussion(
    event.objectId,
    false
  );
  if (!discussion) return;

  await countDiscussions(discussion.commonId, +1);
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };

    if (!discussion.predefinedType) {
      await createInitialMessage({ discussion }, dbConfig);
    }

    const [common, governance] = await Promise.all([
      commonsDb.get(discussion.commonId, false, dbConfig),
      governanceDb.get({ commonId: discussion.commonId }, false),
    ]);
    if (!common?.notion || !governance) return;
    const firstCircleId = Object.values(governance.circles)[0]?.id;
    const discussionVisibility =
      discussion.circleVisibilityByCommon?.[common.id] || [];
    if (
      discussionVisibility.length > 0 &&
      !discussionVisibility.includes(firstCircleId)
    ) {
      return;
    }
    await syncDiscussionToNotion({ discussion, common }, dbConfig);
  });
};

async function createInitialMessage(
  {
    discussion,
  }: {
    discussion: Discussion;
  },
  dbConfig: DbOperationConfig
) {
  const user = await userDb.get(discussion.ownerId, true, dbConfig);
  const userName =
    user?.displayName ??
    `${user?.firstName} ${user?.lastName}` ??
    user?.email ??
    user?.phoneNumber ??
    "User";

  const type = discussion.proposalId ? "proposal" : "discussion";

  const text = [
    {
      type: "paragraph",
      children: [
        { text: `This ${type} was created by ` },
        {
          type: "mention",
          displayName: userName,
          userId: user.uid,
          children: [{ text: "" }],
        },
      ],
    },
  ];
  await discussionMessageDb.addDiscussionMessage(
    {
      commonId: discussion.commonId,
      discussionId: discussion.id,
      ownerName: "System",
      ownerAvatar: "",
      text: JSON.stringify(text),
      mentions: [user.uid],
      ownerType: DiscussionMessageOwnerType.System,
      systemMessageType: SystemDiscussionMessageType.StreamCreatedInternal,
      systemMessageData: {
        type: discussion.proposalId ? "proposal" : "discussion",
        userId: user.uid,
      },
      id: v4(),
      hasUncheckedItems: false,
    },
    dbConfig
  );
}
