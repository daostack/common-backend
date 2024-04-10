import { isNil } from "lodash";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { autoJoinCircles } from "../business/autoJoinCircles";
import { governanceDb } from "../../governance/db";
import {
  AlreadyExistsError,
  DbOperationType,
  isDefined,
  runManagerTransaction,
} from "../../util";
import { follow } from "../services/follow";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { extractFeedItemDataForInbox } from "../../users/business/feedItemInbox";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../business/canAddFeedItemToInbox";
import { CommonsCollection } from "../db/common/CommonsCollection";
import { canAutoJoinCircle } from "../business/canAutoJoinCircle";
import { addCommonMember } from "../business";

export const onCommonMemberAdded = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_ADDED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const results = await Promise.allSettled([
    followGeneralDiscussion(commonId, userId),
    followAndJoinCircles({ commonId, userId }),
  ]);

  await autoJoinProjects({
    commonId,
    userId,
  });

  const errors = results.filter((result) => result.status === "rejected");
  if (errors.length > 0) {
    console.error(
      `Error onCommonMemberAdded: ${JSON.stringify(errors, null, 2)}`
    );
  }
};

async function autoJoinProjects({
  commonId,
  userId,
}: {
  commonId: string;
  userId: string;
}) {
  const projects = await CommonsCollection.where(
    "directParent.commonId",
    "==",
    commonId
  ).get();

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    for (const project of projects.docs) {
      const projectCommon = project.data();
      const [projectGovernance, commonMember] = await Promise.all([
        governanceDb.get({ commonId: projectCommon.id }, false),
        CommonMembersSubcollectionDb.get(
          { userId, commonId: projectCommon.id },
          false
        ),
      ]);
      if (!commonMember && projectGovernance) {
        const circleIds = await Promise.all(
          Object.values(projectGovernance.circles).map(async (circle) => {
            if (await canAutoJoinCircle({ userId, circle })) {
              return circle.id;
            }
          })
        ).then((ids) => ids.filter(isDefined));
        if (circleIds.length > 0) {
          await addCommonMember(
            projectCommon,
            projectGovernance,
            userId,
            circleIds,
            true,
            dbConfig
          );
        }
      }
    }
  });
}

async function followAndJoinCircles(args: {
  commonId: string;
  userId: string;
}) {
  const { commonId, userId } = args;
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    const [governance, commonMember] = await Promise.all([
      governanceDb.get({ commonId }, true),
      CommonMembersSubcollectionDb.get({ userId, commonId }, true, dbConfig),
    ]);
    if (governance.autoFollow) {
      await follow(
        { commonId, commonMember, followMethod: "governance" },
        dbConfig
      );
    }
    await autoJoinCircles({ commonMember, governance }, dbConfig);
  });

  const subcommons = await CommonsCollection.where(
    "directParent.commonId",
    "==",
    commonId
  ).get();
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      subcommons.docs.map(async (subcommonDoc) => {
        const subcommon = subcommonDoc.data();
        const [governance, commonMember] = await Promise.all([
          governanceDb.get({ commonId: subcommon.id }, true),
          CommonMembersSubcollectionDb.get(
            { userId, commonId: subcommon.id },
            false,
            dbConfig
          ),
        ]);
        const circlesToAutoJoin = Object.values(governance.circles).filter(
          (circle) => circle.accessLevel === "open" && circle.autoJoin
        );
        if (circlesToAutoJoin.length === 0) {
          return;
        }

        if (!commonMember) {
          await addCommonMember(
            subcommon,
            governance,
            userId,
            circlesToAutoJoin.map((circle) => circle.id),
            true,
            dbConfig
          );
        } else {
          await autoJoinCircles({ commonMember, governance }, dbConfig);
        }
      })
    );
  });
}

async function followGeneralDiscussion(commonId: string, userId: string) {
  const [generalDiscussion] = (
    await discussionCollection
      .where("commonId", "==", commonId)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
      .get()
  ).docs;

  if (generalDiscussion) {
    const feedItemId = generalDiscussion.id;
    const feedItem = await commonFeedDb.get(
      {
        id: feedItemId,
        commonId,
      },
      true
    );

    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      try {
        const follow = await feedItemFollowsDb.add(
          {
            type: feedItem.data.type,
            feedItemId: feedItem.id,
            emailSubscribed: true,
            pushSubscribed: true,
            commonId,
          },
          userId,
          dbConfig
        );
        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          feedItem.id,
          userId,
          commonId,
          false,
          dbConfig
        );
        const unread =
          !feedObjectUserUnique ||
          feedObjectUserUnique.count > 0 ||
          !feedObjectUserUnique.seen;
        if (canAddFeedItemToInbox(feedItem)) {
          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId,
              commonId,
              itemUpdatedAt: feedItem.updatedAt,
              unread,
              ...extractFeedItemDataForInbox(feedItem),
            },
            dbConfig
          );
        }
      } catch (error) {
        if (!(error instanceof AlreadyExistsError)) {
          throw error;
        }
      }
    });
  }
}
