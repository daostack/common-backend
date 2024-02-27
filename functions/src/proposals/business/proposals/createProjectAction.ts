import { addCommonMember } from "../../../commons/business";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { createProject } from "../../../commons/services/createProject";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { CreateProjectActionArgs } from "../../../shared/schemas";
import {
  createEvent,
  TransactionManagerOperationConfig,
} from "../../../util/db";

export const createProjectAction = async (
  args: CreateProjectActionArgs,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { subcommonDefinition, commonId, userId } = args;

  const [governance, member] = await Promise.all([
    governanceDb.get({ commonId }, true, dbConfig),
    CommonMembersSubcollectionDb.get({ commonId, userId }, true, dbConfig),
  ]);

  const [circleProjectSubcommon, circleProjectGovernance] = await createProject(
    {
      ...subcommonDefinition,
      userId,
      parent: {
        commonId,
        governance,
      },
    },
    dbConfig
  );

  await addCommonMember(
    circleProjectSubcommon,
    circleProjectGovernance,
    member.userId,
    Object.values(circleProjectGovernance.circles).map((circle) => circle.id),
    true,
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

  return circleProjectSubcommon;
};
