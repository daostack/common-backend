import { addCommonMember } from "../../../commons/business";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { createSubcommon } from "../../../commons/services/createSubcommon";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { CreateSubcommonActionArgs } from "../../../shared/schemas";
import { getDerivedGovernanceTemplate } from "../../../util";
import {
  createEvent,
  TransactionManagerOperationConfig,
} from "../../../util/db";

export const createSubcommonAction = async (
  args: CreateSubcommonActionArgs,
  dbConfig: TransactionManagerOperationConfig
) => {
  const {
    subcommonDefinition,
    commonId,
    userId,
    permissionGovernanceId,
    circles: circlesConfig,
  } = args;

  const [governance, permissionGovernance, member] = await Promise.all([
    governanceDb.get({ commonId }, true, dbConfig),
    governanceDb.get({ governanceId: permissionGovernanceId }, true, dbConfig),
    CommonMembersSubcollectionDb.get({ commonId, userId }, true, dbConfig),
  ]);

  const governanceTemplate = await getDerivedGovernanceTemplate(
    permissionGovernance,
    circlesConfig,
    { memberAdmittanceOptions: subcommonDefinition.memberAdmittanceOptions }
  );

  const [circleProjectSubcommon, circleProjectGovernance] =
    await createSubcommon(
      {
        subcommonDefinition,
        governanceTemplate,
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
