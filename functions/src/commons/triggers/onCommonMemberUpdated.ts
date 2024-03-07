import { governanceDb } from "../../governance/db";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import {
  Circle,
  Common,
  CommonMember,
  Governance,
} from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  isDefined,
  runManagerTransactionBatch,
  runTriggerMiddlewares,
  updateOperation,
} from "../../util";
import { commonsDb } from "../db/common";
import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { Change, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { CommonsCollection } from "../db/common/CommonsCollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { addCommonMember } from "../business";
import { generateCirclesDataForCommonMember } from "../business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";
import { makeCaughtObjectReportJson } from "caught-object-report-json";
import { leaveCommon } from "../services/leave";

export const onCommonMemberUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.Members}/{memberId}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      try {
        await updateCirclesInheritance(event.params, event.data);
      } catch (error) {
        logger.error("Error onCommonMemberUpdated trigger", {
          error: makeCaughtObjectReportJson(error),
        });
      }
    })
);

export async function updateCirclesInheritance(
  {
    commonId: memberUpdatedCommonId,
  }: {
    commonId: string;
  },
  update: Change<QueryDocumentSnapshot>
) {
  const { circleIds: circleIdsBefore } = update.before.data() as CommonMember;
  const { circleIds: circleIdsAfter, userId } =
    update.after.data() as CommonMember;
  const didCircleIdsChange =
    circleIdsBefore.length !== circleIdsAfter.length ||
    circleIdsBefore.some((id) => !circleIdsAfter.includes(id)) ||
    circleIdsAfter.some((id) => !circleIdsBefore.includes(id));

  if (!didCircleIdsChange) return;

  const circleIdsBeforeAfterSet = new Set([
    ...circleIdsBefore,
    ...circleIdsAfter,
  ]);

  const [memberUpdatedCommon, memberUpdatedGovernance] = await Promise.all([
    commonsDb.get(memberUpdatedCommonId, false),
    governanceDb.get({ commonId: memberUpdatedCommonId }, false),
  ]);
  if (!memberUpdatedGovernance || !memberUpdatedCommon) return;

  const commons = (
    await CommonsCollection.where(
      "rootCommonId",
      "==",
      memberUpdatedCommon.rootCommonId ?? memberUpdatedCommonId
    ).get()
  ).docs.map((doc) => doc.data());

  const governances = (
    await Promise.all(
      commons.map((common) =>
        governanceDb.get(
          common.governanceId
            ? { governanceId: common.governanceId }
            : { commonId: common.id },
          false
        )
      )
    )
  ).filter(isDefined);

  const circlesAdded: Circle[] = [];
  const circlesRemoved: Circle[] = [];

  for (const circleId of circleIdsBeforeAfterSet.values()) {
    const circle = Object.values(memberUpdatedGovernance.circles).find(
      (circle) => circle.id === circleId
    );
    if (!circle || circle.accessLevel === "inherit") continue;

    if (
      circleIdsBefore.includes(circleId) &&
      !circleIdsAfter.includes(circleId)
    ) {
      circlesRemoved.push(circle);
    } else if (
      !circleIdsBefore.includes(circleId) &&
      circleIdsAfter.includes(circleId)
    ) {
      circlesAdded.push(circle);
    }
  }

  const circlesToInherit = circlesAdded.flatMap((circle) => {
    return governances.flatMap((governance) => {
      return Object.values(governance.circles).flatMap((c) => {
        console.log(
          governance.id,
          c.accessLevel === "inherit" && c.inheritGovernanceId,
          circle.id,
          c.id
        );

        if (
          c.accessLevel === "inherit" &&
          c.inheritGovernanceId === memberUpdatedGovernance.id &&
          c.id === circle.id
        ) {
          const common = commons.find((c) => c.id === governance.commonId);
          if (!isDefined(common)) return [];
          return { circleId: circle.id, governance, common };
        }
        return [];
      });
    });
  });

  const circlesToUninherit = circlesRemoved.flatMap((circle) => {
    return governances.flatMap((governance) => {
      return Object.values(governance.circles).flatMap((c) => {
        if (
          c.accessLevel === "inherit" &&
          c.inheritGovernanceId === memberUpdatedGovernance.id &&
          c.id === circle.id
        ) {
          const common = commons.find((c) => c.id === governance.commonId);
          if (!isDefined(common)) return [];
          return { circleId: circle.id, governance, common };
        }
        return [];
      });
    });
  });

  const data: Record<
    string,
    {
      governance: Governance;
      common: Common;
      circleIdsAdded: string[];
      circleIdsRemoved: string[];
    }
  > = {};

  for (const { circleId, governance, common } of circlesToInherit) {
    if (!data[governance.id]) {
      data[governance.id] = {
        governance,
        common,
        circleIdsAdded: [],
        circleIdsRemoved: [],
      };
    }
    data[governance.id].circleIdsAdded.push(circleId);
  }

  for (const { circleId, governance, common } of circlesToUninherit) {
    if (!data[governance.id]) {
      data[governance.id] = {
        governance,
        common,
        circleIdsAdded: [],
        circleIdsRemoved: [],
      };
    }
    data[governance.id].circleIdsRemoved.push(circleId);
  }

  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    await Promise.all(
      Object.values(data).map(
        async ({ governance, common, circleIdsAdded, circleIdsRemoved }) => {
          const commonMember = await CommonMembersSubcollectionDb.get(
            {
              commonId: governance.commonId,
              userId,
            },
            false
          );
          const circleIds = new Set([
            ...(commonMember?.circleIds || []),
            ...circleIdsAdded,
          ]);
          circleIdsRemoved.forEach((id) => circleIds.delete(id));

          if (commonMember) {
            if (circleIds.size === 0) {
              await leaveCommon({ common, userId }, dbConfig);
            } else {
              const circleIdsToSet = Object.values(
                generateCirclesDataForCommonMember(
                  governance.circles,
                  Array.from(circleIds)
                ).circles.map
              );
              await updateOperation(
                dbConfig,
                CommonMembersSubcollection(common.id).doc(commonMember.id),
                {
                  circleIds: circleIdsToSet,
                }
              );
            }
          } else if (!commonMember && circleIds.size > 0) {
            await addCommonMember(
              common,
              governance,
              userId,
              Array.from(circleIds),
              true,
              dbConfig
            );
          }
        }
      )
    );
  });
}
