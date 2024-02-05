import { governanceDb } from "../../governance/db";
import { EVENT_TYPES } from "../../shared/enums";
import { Common, Governance, IEvent } from "../../shared/interfaces";
import {
  AlreadyExistsError,
  DbOperationConfig,
  DbOperationType,
  isDefined,
  runManagerTransaction,
} from "../../util";
import { addCommonMember } from "../business";
import { canAutoJoinCircle } from "../business/canAutoJoinCircle";
import { createCommonFeedObject } from "../business/createCommonFeedObject";
import { commonsDb } from "../db/common";
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";

export const onProjectCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.PROJECT_CREATED }
) => {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    if (!event.objectId) return;
    await createCommonFeedObject(
      { type: EVENT_TYPES.PROJECT_CREATED, objectId: event.objectId },
      dbConfig
    );
    const [common, governance] = await Promise.all([
      commonsDb.get(event.objectId, true, dbConfig),
      governanceDb.get({ commonId: event.objectId }, true, dbConfig),
    ]);
    await addParentMembers(
      {
        common,
        governance,
      },
      dbConfig
    );
  });
};

async function addParentMembers(
  {
    common,
    governance,
  }: {
    common: Common;
    governance: Governance;
  },
  dbConfig: DbOperationConfig
) {
  if (!common.directParent?.commonId) return;
  const parentCommon = await commonsDb.get(
    common.directParent?.commonId,
    true,
    dbConfig
  );
  logger.info("Running addParentMembers");
  const parentCommonMembers = (
    await CommonMembersSubcollection(parentCommon.id).get()
  ).docs.map((mod) => mod.data());
  logger.info("parentCommonMembers", parentCommonMembers);

  const parentCommonUserIds = [
    ...new Set(parentCommonMembers.map((member) => member.userId)),
  ];

  let memberCount = common.memberCount;
  await Promise.all(
    parentCommonUserIds.map(async (userId) => {
      const circleIds = await Promise.all(
        Object.values(governance.circles).map(async (circle) => {
          if (await canAutoJoinCircle({ userId, circle })) {
            return circle.id;
          }
        })
      ).then((ids) => ids.filter(isDefined));
      if (circleIds.length > 0) {
        try {
          await addCommonMember(
            common,
            governance,
            userId,
            circleIds,
            true,
            dbConfig
          );
          memberCount += 1;
        } catch (err) {
          if (!(err instanceof AlreadyExistsError)) {
            throw err;
          }
        }
      }
    })
  );

  await commonsDb.update({ memberCount }, common.id, true, dbConfig);
}
