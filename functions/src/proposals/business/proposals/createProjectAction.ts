import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { CIRCLE_TYPES } from "../../../shared/interfaces";
import { CreateProjectActionArgs } from "../../../shared/schemas";
import {
  TransactionManagerOperationConfig,
  createEvent,
} from "../../../util/db";
import { assignCircleToMemberActionInternal } from "./assignCircleToMemberAction";
import { createCircleAction } from "./createCircleAction";

export const createProjectAction = async (
  args: CreateProjectActionArgs,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { newCircleArgs, subcommonDefinition, commonId, userId } = args;

  const [governance, member] = await Promise.all([
    governanceDb.get({ commonId }, true, dbConfig),
    CommonMembersSubcollectionDb.get({ commonId, userId }, true, dbConfig),
  ]);

  let lowestHierarchyTier: number;

  Object.values(governance.circles).find((circle) => {
    if (circle.hierarchy === null) return false;
    if (isNaN(lowestHierarchyTier))
      lowestHierarchyTier = circle.hierarchy?.tier;
    else {
      if (circle.hierarchy?.tier < lowestHierarchyTier)
        lowestHierarchyTier = circle.hierarchy?.tier;
    }
  });

  const newCircleArgsCopy = JSON.parse(
    JSON.stringify({ ...newCircleArgs, type: CIRCLE_TYPES.project })
  ) as CreateProjectActionArgs["newCircleArgs"];

  Object.values(governance.circles).forEach((circle) => {
    if (circle.hierarchy === null) return;
    else {
      if (circle.hierarchy.tier === lowestHierarchyTier) {
        newCircleArgsCopy.existingCircleChanges.push({
          id: circle.id,
          allowedAssignProposal: true,
          allowedRemoveProposal: false,
          assignProposalWeights: false,
          removeProposalWeights: false,
        });
      }
    }
  });

  newCircleArgsCopy.circleDefinition.type = CIRCLE_TYPES.project;

  let [newProjectCircle, updatedGovernance] = await createCircleAction(
    { ...newCircleArgsCopy, commonId },
    dbConfig
  );

  const [circleProjectSubcommon, circleProjectGovernance] =
    await createSubcommon(
      {
        ...subcommonDefinition,
        userId,
        circleId: newProjectCircle.id,
        parent: {
          commonId,
          governance: updatedGovernance,
        },
      },
      dbConfig
    );

  await assignCircleToMemberActionInternal(
    {
      commonId,
      member,
      circleId: newProjectCircle.id,
      governance: updatedGovernance,
      project: circleProjectSubcommon,
      projectGovernance: circleProjectGovernance,
      projectCircleIds: Object.values(circleProjectGovernance.circles).map(
        (circle) => circle.id
      ),
    },
    dbConfig
  );

  await createEvent(
    {
      userId,
      objectId: circleProjectSubcommon.id,
      type: EVENT_TYPES.PROJECT_CREATED,
    },
    dbConfig
  );

  return { newProjectCircle, circleProjectSubcommon };
};
