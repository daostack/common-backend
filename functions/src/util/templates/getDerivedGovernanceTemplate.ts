import {
  GovernanceTemplate,
  GlobalProposalRules,
  CreateSubcommonActionArgs,
} from "../../shared/schemas";
import { findGovCircleWithIndex } from "../helpers";
import { GlobalDefinition, Governance } from "../../shared/interfaces";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { ArgumentError } from "../errors";
import { governanceDb } from "../../governance/db";
import { v4 } from "uuid";
import { ProposalOutcomeUnit } from "../../shared/enums";

type CircleConfig = {
  circleId: string;
  inheritFrom?: {
    governanceId: string;
    circleId: string;
  };
};

export const getDerivedGovernanceTemplate = async (
  permissionGovernance: Governance,
  circlesConfig: CircleConfig[],
  {
    memberAdmittanceOptions,
  }: {
    memberAdmittanceOptions: Pick<
      CreateSubcommonActionArgs["subcommonDefinition"]["memberAdmittanceOptions"],
      "autoApprove"
    >;
  }
): Promise<GovernanceTemplate> => {
  const highestCircle = getHighestCircle(permissionGovernance.circles);
  if (!circlesConfig.some((circle) => circle.circleId === highestCircle.id)) {
    throw new ArgumentError(
      `The highest circle in the permission governance (${highestCircle.id}) must be in the new circles`
    );
  }
  const circlesConfigData = await Promise.all(
    circlesConfig.map(async (circle) => {
      const inheritGovernance = circle.inheritFrom
        ? await governanceDb.get(
            { governanceId: circle.inheritFrom.governanceId },
            true
          )
        : undefined;
      const permissionCircle = findGovCircleWithIndex(
        permissionGovernance.circles,
        circle.circleId
      );
      const inheritCircle =
        circle.inheritFrom && inheritGovernance
          ? findGovCircleWithIndex(
              inheritGovernance.circles,
              circle.inheritFrom.circleId
            )
          : undefined;

      return {
        permissionCircle,
        inheritGovernance,
        inheritCircle,
      };
    })
  );

  const reIndexWeight = (w: { circles: number[]; value: number }) => {
    const circles = w.circles.flatMap((circleIndex) => {
      const newIndex = circlesConfigData.findIndex(
        (c) => c.permissionCircle.circleIndex === circleIndex
      );
      if (newIndex === -1) {
        return [];
      }
      return [newIndex];
    });
    w.circles = circles;
    return w;
  };

  const actions = Object.entries(permissionGovernance.actions).reduce<
    Partial<GovernanceTemplate["actions"]>
  >(
    (acc, [action, value]) => {
      if (value === false) {
        return acc;
      }
      return {
        ...acc,
        [action]: value,
      };
    },
    { DELETE_COMMON: true }
  );

  const circles: GovernanceTemplate["circles"] = circlesConfigData.map(
    (circleConfig) => {
      const { permissionCircle, inheritCircle, inheritGovernance } =
        circleConfig;

      const allowedProposals = Object.entries(
        permissionCircle.circle.allowedProposals
      ).reduce<GovernanceTemplate["circles"][0]["allowedProposals"]>(
        (acc, [proposal, value]) => {
          if (value !== true) {
            return acc;
          }
          return {
            ...acc,
            [proposal]: value,
          };
        },
        {}
      );

      const newAssignCircleProposal = Object.keys(
        permissionCircle.circle.allowedProposals.ASSIGN_CIRCLE || {}
      ).flatMap((circleId) => {
        const newIndex = circlesConfigData.findIndex(
          (c) => c.permissionCircle.circle.id === circleId
        );
        if (newIndex === -1) {
          return [];
        }
        return [newIndex];
      });
      if (newAssignCircleProposal.length > 0) {
        allowedProposals.ASSIGN_CIRCLE = newAssignCircleProposal;
      }

      const newRemoveCircleProposal = Object.keys(
        permissionCircle.circle.allowedProposals.REMOVE_CIRCLE || {}
      ).flatMap((circleId) => {
        const newIndex = circlesConfigData.findIndex(
          (c) => c.permissionCircle.circle.id === circleId
        );
        if (newIndex === -1) {
          return [];
        }
        return [newIndex];
      });
      if (newRemoveCircleProposal.length > 0) {
        allowedProposals.REMOVE_CIRCLE = newRemoveCircleProposal;
      }

      const removeCircleProposal =
        permissionGovernance.proposals.REMOVE_CIRCLE?.[
          permissionCircle.circle.id
        ];
      const assignCircleProposal =
        permissionGovernance.proposals.ASSIGN_CIRCLE?.[
          permissionCircle.circle.id
        ];
      let assignProposalDefinition: GovernanceTemplate["circles"][0]["assignProposalDefinition"];
      let removeProposalDefinition: GovernanceTemplate["circles"][0]["removeProposalDefinition"];
      if (removeCircleProposal) {
        removeProposalDefinition = {
          local: removeCircleProposal.local || {},
          limitations: removeCircleProposal.limitations || {},
          global: transformProposalGlobalDefinition(
            removeCircleProposal.global
          ),
        };
        removeProposalDefinition.global.weights.forEach(reIndexWeight);
      }
      if (assignCircleProposal) {
        assignProposalDefinition = {
          local: assignCircleProposal.local || {},
          limitations: assignCircleProposal.limitations || {},
          global: transformProposalGlobalDefinition(
            assignCircleProposal.global
          ),
        };
        assignProposalDefinition.global.weights.forEach(reIndexWeight);
      }

      if (inheritGovernance && !inheritCircle) {
        throw new ArgumentError(
          `Circle ${permissionCircle.circle.name} in governance ${permissionGovernance.id} is set to inherit from a circle that does not exist in governance ${inheritGovernance.id}`
        );
      }

      const newCircle: GovernanceTemplate["circles"][0] = {
        id: inheritCircle ? inheritCircle.circle.id : v4(),
        name: permissionCircle.circle.name,
        allowedActions: {
          ...permissionCircle.circle.allowedActions,
          ...(permissionCircle.circle.name === "Admin" && {
            DELETE_COMMON: true,
          }),
        },
        allowedProposals,
        hierarchy: permissionCircle.circle.hierarchy,
        assignProposalDefinition,
        removeProposalDefinition,
        derivedFrom: {
          governanceId: permissionGovernance.id,
          circleId: permissionCircle.circle.id,
        },
        ...(inheritGovernance && inheritCircle
          ? {
              accessLevel: "inherit",
              inheritFrom: {
                circleId: inheritCircle.circle.id,
                governanceId: inheritGovernance.id,
              },
            }
          : {
              accessLevel: permissionCircle.circle.accessLevel || "close",
            }),
      };
      return newCircle;
    }
  );

  let lowestHierarchyCircleData:
    | {
        index: number;
        circle: GovernanceTemplate["circles"][0];
        tier: number;
      }
    | undefined;
  circles.forEach((circle, index) => {
    if (circle.hierarchy === null) {
      return;
    }
    if (
      lowestHierarchyCircleData?.tier === undefined ||
      isNaN(lowestHierarchyCircleData?.tier)
    ) {
      lowestHierarchyCircleData = {
        tier: circle.hierarchy?.tier,
        circle,
        index,
      };
    } else {
      if (circle.hierarchy?.tier < lowestHierarchyCircleData?.tier) {
        lowestHierarchyCircleData = {
          tier: circle.hierarchy?.tier,
          circle,
          index,
        };
      }
    }
  });

  const proposals = Object.entries(permissionGovernance.proposals).reduce<
    GovernanceTemplate["proposals"]
  >((acc, [proposal, value]) => {
    if (
      ["ASSIGN_CIRCLE", "REMOVE_CIRCLE", "MEMBER_ADMITTANCE"].includes(proposal)
    ) {
      return acc;
    }
    let newGlobal: GlobalProposalRules | undefined;
    if (value.global) {
      newGlobal = transformProposalGlobalDefinition(
        value.global as GlobalDefinition
      );
      newGlobal.weights.forEach(reIndexWeight);
    }
    let newLocal = value.local || {};
    return {
      ...acc,
      [proposal]: {
        local: newLocal,
        limitations: value.limitations || {},
        ...(newGlobal && {
          global: newGlobal,
        }),
      },
    };
  }, {});

  if (
    lowestHierarchyCircleData?.circle &&
    !lowestHierarchyCircleData.circle.inheritFrom
  ) {
    const lowestCircleIndex = lowestHierarchyCircleData.index;
    proposals.MEMBER_ADMITTANCE = {
      global: {
        quorum: 0,
        weights: [
          {
            circles: circlesConfigData.flatMap((_, index) => {
              if (index <= lowestCircleIndex) {
                return [];
              }
              return [index];
            }),
            value: 100,
          },
        ],
        ...(memberAdmittanceOptions.autoApprove
          ? {
              minApprove: 0,
              minApproveUnit: ProposalOutcomeUnit.PERCENT,
              maxReject: 20,
              maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            }
          : {
              minApprove: 1,
              minApproveUnit: ProposalOutcomeUnit.ABSOLUTE,
              maxReject: 20,
              maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            }),
        votingDuration: 0,
        discussionDuration: 0,
      },
      local: {
        defaultCircle: lowestHierarchyCircleData.index,
        optimisticAdmittance: false,
      },
      limitations: {
        minFeeOneTime: null,
        minFeeMonthly: null,
        paymentMustGoThrough: false,
      },
    };
  }

  return {
    circles,
    actions,
    proposals,
    discussions: {
      defaultVisibility: 0,
    },
    autoFollow: false,
  };
};

function transformProposalGlobalDefinition(
  global: GlobalDefinition
): GlobalProposalRules {
  return {
    ...global,
    weights: (global.weights || []).map((w) => {
      return {
        value: w.value,
        circles: Object.keys(w.circles?.map || {}).map((index) =>
          parseInt(index, 10)
        ),
      };
    }),
  };
}
