import { InferType, array, boolean, object, string } from "yup";
import { governanceDb } from "../db";
import {
  DbOperationConfig,
  DbOperationType,
  getDerivedGovernanceTemplate,
  isDefined,
  runManagerTransaction,
} from "../../util";
import { validatedAnEditGovernance } from "../business/validatedAnCreateGovernance";
import { EditGovernanceTemplate } from "../../shared/schemas";
import { v4 } from "uuid";
import { governanceService } from ".";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { checkCirclesInheritance } from "../../commons/business/checkCirclesInheritance";
import { commonsDb } from "../../commons/db/common";

export const updateCirclesPayloadSchema = object({
  governanceId: string().required(),
  permissionGovernanceId: string().required(),
  circles: array()
    .of(
      object({
        type: string().oneOf(["new", "existing"]).required(),
        circleId: string().required(),
        inheritFrom: object({
          governanceId: string().required(),
          circleId: string().required(),
        })
          .optional()
          .default(undefined),
      })
    )
    .required(),
  memberAdmittanceOptions: object({
    autoApprove: boolean().default(false),
  }),
}).noUnknown();

export type UpdateCirclesPayloadSchema = InferType<
  typeof updateCirclesPayloadSchema
>;

export const updateCirclesService = async (
  payload: UpdateCirclesPayloadSchema,
  userId: string
) => {
  const [governance, permissionGovernance] = await Promise.all([
    governanceDb.get({ governanceId: payload.governanceId }, true),
    governanceDb.get({ governanceId: payload.permissionGovernanceId }, true),
  ]);

  const common = await commonsDb.get(governance.commonId, true);

  const governanceTemplate = await getDerivedGovernanceTemplate(
    permissionGovernance,
    payload.circles,
    { memberAdmittanceOptions: payload.memberAdmittanceOptions }
  );

  const editGovernanceTemplate: EditGovernanceTemplate = {
    ...governanceTemplate,
    circles: governanceTemplate.circles.map((circle) => {
      return {
        ...circle,
        id: circle.id || v4(),
      };
    }),
  };

  const templateRules = governance.unstructuredRules || [];
  const { actions, circles, proposals } = await validatedAnEditGovernance(
    governance.commonId,
    editGovernanceTemplate,
    templateRules
  );

  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };

    const circlesConfig = await Promise.all(
      payload.circles.map(async (circle) => {
        const inheritGovernance = circle.inheritFrom
          ? await governanceDb.get(
              { governanceId: circle.inheritFrom.governanceId },
              true
            )
          : undefined;
        return {
          ...circle,
          inheritFrom:
            circle.inheritFrom && inheritGovernance
              ? {
                  governance: inheritGovernance,
                  circleId: circle.inheritFrom.circleId,
                }
              : undefined,
        };
      })
    );

    const commonMembers = await CommonMembersSubcollectionDb.getMany(
      { commonId: governance.commonId },
      true,
      dbConfig
    );

    const membersCircles = await Promise.all(
      commonMembers.map(async (member) => {
        const circleIdsAfter = (
          await Promise.all(
            circlesConfig.map(async (circle) => {
              if (circle.type === "existing") {
                if (member.circleIds.includes(circle.circleId)) {
                  return circle.circleId;
                }
                return undefined;
              }

              if (circle.inheritFrom) {
                const inheritMember = await CommonMembersSubcollectionDb.get(
                  { commonId: governance.commonId, userId: member.userId },
                  false,
                  dbConfig
                );
                if (
                  inheritMember &&
                  inheritMember.circleIds.includes(circle.circleId)
                ) {
                  return circle.circleId;
                }
                return undefined;
              }

              return undefined;
            })
          )
        ).filter(isDefined);
        return {
          circleIdsBefore: member.circleIds,
          circleIdsAfter,
          id: member.id,
          commonId: governance.commonId,
          userId: member.userId,
        };
      })
    );

    const changes = await checkCirclesInheritance({
      members: membersCircles,
      common,
      governance,
    });

    await governanceService.update(
      { actions, circles, proposals },
      governance.id,
      userId,
      dbConfig
    );

    await Promise.all(
      changes.map(async (change) => {
        await Promise.all(
          change.members.map(async (member) => {
            await CommonMembersSubcollectionDb.update(
              {
                commonId: change.common.id,
                commonMemberId: member.id,
                update: {
                  circleIds: member.circleIds,
                },
              },
              dbConfig
            );
          })
        );
      })
    );
  });
};
