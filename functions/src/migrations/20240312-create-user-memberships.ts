import { generateCirclesDataForCommonMember } from "../commons/business/generateCirclesDataForCommonMember";
import { governanceDb } from "../governance/db";
import { db } from "../settings";
import { ACTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember, UserMemberships } from "../shared/interfaces";
import { userMembershipsDb } from "../users/db/memberships/UserMembershipsDb";
import {
  DbOperationConfig,
  DbOperationType,
  isDefined,
  runManagerTransactionBatch,
} from "../util";

const migration = async () => {
  const membershipDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.Members).get()
  ).docs;

  const mebershipsWithGovernance = (
    await Promise.all(
      membershipDocs.map(async (membershipDoc) => {
        const commonMember = membershipDoc.data() as CommonMember;
        const commonId = membershipDoc.ref.parent.parent?.id;
        if (!commonId) return;
        const governance = await governanceDb.get({ commonId }, false);
        if (!governance) return;
        return {
          commonId,
          commonMember,
          governance,
        };
      })
    )
  ).filter(isDefined);

  const data = mebershipsWithGovernance.reduce<Record<string, UserMemberships>>(
    (acc, { commonId, commonMember, governance }) => {
      if (!commonId) return acc;
      acc[commonMember.userId] = {
        ...acc[commonMember.userId],
        id: commonMember.userId,
        commons: {
          ...acc[commonMember.userId]?.commons,
          [commonId]: {
            circleIds: commonMember.circleIds,
            memberId: commonMember.id,
            allowedActions: (Object.keys(
              generateCirclesDataForCommonMember(
                governance.circles,
                commonMember.circleIds
              ).allowedActions
            ) as ACTIONS[]).filter(
              action => [ACTIONS.LINK_TO_HERE, ACTIONS.MOVE_TO_HERE, ACTIONS.CREATE_PROJECT].includes(action)
            ),
          },
        },
      };

      return acc;
    },
    {}
  );

  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    await Promise.all(
      Object.entries(data).map(async ([userId, memberships]) => {
        await userMembershipsDb.add(userId, memberships, dbConfig);
      })
    );
  });
};

(async () => await migration())();
