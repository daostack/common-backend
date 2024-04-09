import { InferType, array, boolean, object, string } from "yup";
import { governanceDb } from "../db";
import { isDefined } from "../../util";
import { commonsDb } from "../../commons/db/common";
import { checkCirclesInheritance } from "../../commons/business/checkCirclesInheritance";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";

export const previewCirclesUpdatePayloadSchema = object({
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

export type PreviewCirclesUpdatePayloadSchema = InferType<
  typeof previewCirclesUpdatePayloadSchema
>;

export const previewCirclesUpdateService = async (
  payload: PreviewCirclesUpdatePayloadSchema
) => {
  const [governance, permissionGovernance] = await Promise.all([
    governanceDb.get({ governanceId: payload.governanceId }, true),
    governanceDb.get({ governanceId: payload.permissionGovernanceId }, true),
  ]);
  const common = await commonsDb.get(governance.commonId, true);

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
    true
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
                false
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
    // permissionGovernance,
  });

  return {
    changes: changes.map((change) => ({
      commonId: change.common.id,
      governanceId: change.governance.id,
      members: change.members.map((member) => {
        return {
          id: member.id,
          circlesAdded: member.circlesAdded.map((circle) => ({
            id: circle.id,
            name: circle.name,
          })),
          circlesRemoved: member.circlesRemoved.map((circle) => ({
            id: circle.id,
            name: circle.name,
          })),
          circleIds: member.circleIds,
        };
      }),
    })),
  };
};
