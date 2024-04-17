import { v4 } from "uuid";
import { ArgumentError, CommonError } from "../../util/errors";
import {
  EditGovernanceTemplate,
  GovernanceTemplate,
  editGovernanceTemplate,
  governanceTemplate,
  UnstructuredRules,
  unstructuredRules as unstructuredRulesSchema,
} from "../../shared/schemas";
import { PROPOSALS } from "../../shared/enums";
import {
  Circles,
  AllowedProposals,
  Proposals,
  Governance,
  BaseEntity,
  UnstructuredRule,
  Circle,
} from "../../shared/interfaces";
import { proposalValidationAndFormat } from "./proposalValidationAndFormat";
import { array, InferType, string, object } from "yup";
import { circleIndexGuard } from "../../util";

/**
 * The assumption is the common id is final
 */
export const validatedAnCreateGovernance = async (
  commonId: string,
  payload: GovernanceTemplate,
  rules: UnstructuredRules
) => {
  const validatedGovernanceDraft = await governanceTemplate.validate(payload, {
    abortEarly: false,
    stripUnknown: false,
  });
  const unstructuredRules = await unstructuredRulesSchema.validate(rules, {
    abortEarly: false,
    stripUnknown: false,
  });

  const { proposals, actions, circles, discussions, autoFollow } =
    validatedGovernanceDraft;

  const formattedData = formatGovernanceTemplate(actions, proposals, circles);

  const formattedUnstructuredRules = unstructuredRules.reduce<
    UnstructuredRule[]
  >((prev, next) => [...prev, { ...next, id: v4() }], []);

  let defaultVisibilityCircle: Circle | undefined;
  if (discussions.defaultVisibility !== undefined) {
    defaultVisibilityCircle =
      formattedData.circles[circleIndexGuard(discussions.defaultVisibility)];
    if (!defaultVisibilityCircle) {
      throw new CommonError(
        "Invalid defaultVisibilityCircle",
        discussions.defaultVisibility
      );
    }
  }

  const structuredGovernance: Omit<Governance, keyof BaseEntity> = {
    proposals: formattedData.proposals,
    circles: formattedData.circles,
    unstructuredRules: formattedUnstructuredRules,
    actions,
    commonId,
    discussions: {
      ...(!!defaultVisibilityCircle && {
        defaultVisibility: defaultVisibilityCircle.id,
      }),
    },
    autoFollow,
  };

  return structuredGovernance;
};

const existingUnstructuredRule = object({
  id: string().required(),
  title: string().required(),
  definition: string().required(),
}).noUnknown(true);
const existingUnstructuredRulesSchema = array()
  .of(existingUnstructuredRule)
  .max(32)
  .default([]);
export const validatedAnEditGovernance = async (
  commonId: string,
  payload: EditGovernanceTemplate,
  rules: InferType<typeof existingUnstructuredRulesSchema>
) => {
  const validatedGovernanceDraft = await editGovernanceTemplate.validate(
    payload,
    {
      abortEarly: false,
      stripUnknown: false,
    }
  );

  const unstructuredRules = await existingUnstructuredRulesSchema.validate(
    rules,
    {
      abortEarly: false,
      stripUnknown: false,
    }
  );

  const { proposals, actions, circles, discussions, autoFollow } =
    validatedGovernanceDraft;

  const governanceActions = Object.keys(actions);
  const governanceProposals = Object.keys(proposals);

  const formattedProposals: Partial<Proposals> = {};

  let hierarchy: Set<number> = new Set();

  const circleIds = circles.reduce<Record<number, string>>(
    (prev, next, index) => {
      if (next.hierarchy)
        hierarchy = new Set([
          ...hierarchy,
          ...next.hierarchy.exclusions,
          next.hierarchy.tier,
        ]);
      return { ...prev, [index]: next.id };
    },
    {}
  );

  const formattedCircles = circles.reduce<Circles>((prev, next, index) => {
    const allowedActions = Object.keys(next.allowedActions);

    const actionsContained = allowedActions.every((action) =>
      governanceActions.includes(action)
    );
    if (!actionsContained)
      throw new CommonError(
        "actions in circle are not contained in the governance definition",
        { next }
      );

    const allowedProposals: AllowedProposals = {};

    Object.entries(next.allowedProposals).forEach(([proposalKey]) => {
      if (
        proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
        proposalKey === PROPOSALS.REMOVE_CIRCLE
      )
        return;

      if (!governanceProposals.includes(proposalKey))
        throw new ArgumentError(
          "proposals in circle are not contained in the governance definition",
          next
        );

      if (
        proposalKey !== PROPOSALS.ASSIGN_CIRCLE &&
        proposalKey !== PROPOSALS.REMOVE_CIRCLE
      ) {
        allowedProposals[proposalKey as PROPOSALS.SURVEY] = true;
      }
    });

    if (
      next.allowedProposals?.ASSIGN_CIRCLE &&
      !next.allowedProposals.ASSIGN_CIRCLE.every(
        (circleIndex) => circleIds[circleIndex]
      )
    ) {
      throw new CommonError(
        "Assign circle indexes are not defined in governance",
        {
          circles: next.allowedProposals?.ASSIGN_CIRCLE,
        }
      );
    } else if (next.allowedProposals?.ASSIGN_CIRCLE) {
      allowedProposals.ASSIGN_CIRCLE =
        next.allowedProposals.ASSIGN_CIRCLE.reduce((prev, next) => {
          if (!circleIds[next])
            throw new CommonError("An error occured when getting circle id");
          return { ...prev, [circleIds[next]]: true };
        }, {});
    }

    if (
      next.allowedProposals?.REMOVE_CIRCLE &&
      !next.allowedProposals.REMOVE_CIRCLE.every(
        (circleIndex) => circleIds[circleIndex]
      )
    ) {
      throw new CommonError(
        "Remove circle indexes are not defined in governance",
        {
          circles: next.allowedProposals?.REMOVE_CIRCLE,
        }
      );
    } else if (next.allowedProposals?.REMOVE_CIRCLE) {
      allowedProposals.REMOVE_CIRCLE =
        next.allowedProposals.REMOVE_CIRCLE.reduce((prev, next) => {
          if (!circleIds[next])
            throw new CommonError("An error occured when getting circle id");
          return { ...prev, [circleIds[next]]: true };
        }, {});
    }

    if (next.assignProposalDefinition) {
      if (!formattedProposals.ASSIGN_CIRCLE) {
        formattedProposals[PROPOSALS.ASSIGN_CIRCLE] = {
          [circleIds[index]]: proposalValidationAndFormat(
            circleIds,
            next.assignProposalDefinition,
            PROPOSALS.ASSIGN_CIRCLE
          ),
        };
      } else {
        formattedProposals.ASSIGN_CIRCLE[circleIds[index]] =
          proposalValidationAndFormat(
            circleIds,
            next.assignProposalDefinition,
            PROPOSALS.ASSIGN_CIRCLE
          );
      }
    }

    if (next.removeProposalDefinition) {
      if (!formattedProposals.REMOVE_CIRCLE) {
        formattedProposals[PROPOSALS.REMOVE_CIRCLE] = {
          [circleIds[index]]: proposalValidationAndFormat(
            circleIds,
            next.removeProposalDefinition,
            PROPOSALS.REMOVE_CIRCLE
          ),
        };
      } else {
        formattedProposals.REMOVE_CIRCLE[circleIds[index]] =
          proposalValidationAndFormat(
            circleIds,
            next.removeProposalDefinition,
            PROPOSALS.REMOVE_CIRCLE
          );
      }
    }

    const circle = {
      id: circleIds[index],
      name: next.name,
      allowedActions: next.allowedActions,
      allowedProposals,
      hierarchy: next.hierarchy,
    };

    if (next.hierarchy) {
      [...next.hierarchy.exclusions, next.hierarchy.tier].forEach((tier) => {
        if (!hierarchy.has(tier))
          throw new CommonError("tier not specified in governance", {
            circle: next,
            tier,
            hierarchy,
          });
      });
    }

    return { ...prev, [index]: circle };
  }, {});

  (Object.keys(proposals) as Array<keyof typeof proposals>).forEach(
    (proposalKey) => {
      const proposal = proposals[proposalKey];
      if (!proposal)
        throw new CommonError("Proposal is undefined on governance!", {
          payload,
          proposalKey,
        });

      switch (proposalKey) {
        case PROPOSALS.MEMBER_ADMITTANCE:
          formattedProposals.MEMBER_ADMITTANCE = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.MEMBER_ADMITTANCE
          );
          break;
        case PROPOSALS.FUNDS_ALLOCATION:
          formattedProposals.FUNDS_ALLOCATION = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.FUNDS_ALLOCATION
          );
          break;
        case PROPOSALS.SURVEY:
          formattedProposals.SURVEY = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.SURVEY
          );
          break;
        case PROPOSALS.CREATE_CIRCLE:
          formattedProposals.CREATE_CIRCLE = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.CREATE_CIRCLE
          );
          break;
        case PROPOSALS.DELETE_COMMON:
          formattedProposals.DELETE_COMMON = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.DELETE_COMMON
          );
          break;
        default:
          throw new CommonError("Unimplemented proposalkey!", {
            proposalKey,
            payload,
          });
      }
    }
  );

  let defaultVisibilityCircle: Circle | undefined;
  if (discussions.defaultVisibility !== undefined) {
    defaultVisibilityCircle =
      formattedCircles[circleIndexGuard(discussions.defaultVisibility)];
    if (!defaultVisibilityCircle) {
      throw new CommonError(
        "Invalid defaultVisibilityCircle",
        discussions.defaultVisibility
      );
    }
  }
  const structuredGovernance: Omit<Governance, keyof BaseEntity> = {
    proposals: formattedProposals,
    circles: formattedCircles,
    unstructuredRules,
    actions,
    commonId,
    discussions: {
      ...(!!defaultVisibilityCircle && {
        defaultVisibility: defaultVisibilityCircle.id,
      }),
    },
    autoFollow,
  };

  return structuredGovernance;
};

function formatGovernanceTemplate(
  actions: GovernanceTemplate["actions"],
  proposals: GovernanceTemplate["proposals"],
  circles: (
    | GovernanceTemplate["circles"][0]
    | EditGovernanceTemplate["circles"][0]
  )[]
) {
  const governanceActions = Object.keys(actions);
  const governanceProposals = Object.keys(proposals);

  let hierarchy: Set<number> = new Set();

  const circleIds = circles.reduce<Record<string, string>>(
    (prev, next, index) => {
      if (next.hierarchy)
        hierarchy = new Set([
          ...hierarchy,
          ...next.hierarchy.exclusions,
          next.hierarchy.tier,
        ]);
      let id: string;
      if (next.id) {
        id = next.id;
      } else {
        id = v4();
      }
      return { ...prev, [index]: id };
    },
    {}
  );

  const formattedProposals: Partial<Proposals> = {};

  const formattedCircles = circles.reduce<Circles>((prev, next, index) => {
    const allowedActions = Object.keys(next.allowedActions);

    const actionsContained = allowedActions.every((action) =>
      governanceActions.includes(action)
    );
    if (!actionsContained)
      throw new CommonError(
        "actions in circle are not contained in the governance definition",
        { next }
      );

    const allowedProposals: AllowedProposals = {};

    Object.entries(next.allowedProposals).forEach(([proposalKey]) => {
      if (
        proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
        proposalKey === PROPOSALS.REMOVE_CIRCLE
      )
        return;

      if (!governanceProposals.includes(proposalKey))
        throw new ArgumentError(
          "proposals in circle are not contained in the governance definition",
          next
        );

      if (
        proposalKey !== PROPOSALS.ASSIGN_CIRCLE &&
        proposalKey !== PROPOSALS.REMOVE_CIRCLE
      ) {
        allowedProposals[proposalKey as PROPOSALS.SURVEY] = true;
      }
    });

    if (
      next.allowedProposals?.ASSIGN_CIRCLE &&
      !next.allowedProposals.ASSIGN_CIRCLE.every(
        (circleIndex) => circleIds[circleIndex]
      )
    ) {
      throw new CommonError(
        "Assign circle indexes are not defined in governance",
        {
          circles: next.allowedProposals?.ASSIGN_CIRCLE,
        }
      );
    } else if (next.allowedProposals?.ASSIGN_CIRCLE) {
      allowedProposals.ASSIGN_CIRCLE =
        next.allowedProposals.ASSIGN_CIRCLE.reduce((prev, next) => {
          if (!circleIds[next])
            throw new CommonError("An error occured when getting circle id");
          return { ...prev, [circleIds[next]]: true };
        }, {});
    }

    if (
      next.allowedProposals?.REMOVE_CIRCLE &&
      !next.allowedProposals.REMOVE_CIRCLE.every(
        (circleIndex) => circleIds[circleIndex]
      )
    ) {
      throw new CommonError(
        "Remove circle indexes are not defined in governance",
        {
          circles: next.allowedProposals?.REMOVE_CIRCLE,
        }
      );
    } else if (next.allowedProposals?.REMOVE_CIRCLE) {
      allowedProposals.REMOVE_CIRCLE =
        next.allowedProposals.REMOVE_CIRCLE.reduce((prev, next) => {
          if (!circleIds[next])
            throw new CommonError("An error occured when getting circle id");
          return { ...prev, [circleIds[next]]: true };
        }, {});
    }

    if (next.assignProposalDefinition) {
      if (!formattedProposals.ASSIGN_CIRCLE) {
        formattedProposals[PROPOSALS.ASSIGN_CIRCLE] = {
          [circleIds[index]]: proposalValidationAndFormat(
            circleIds,
            next.assignProposalDefinition,
            PROPOSALS.ASSIGN_CIRCLE
          ),
        };
      } else {
        formattedProposals.ASSIGN_CIRCLE[circleIds[index]] =
          proposalValidationAndFormat(
            circleIds,
            next.assignProposalDefinition,
            PROPOSALS.ASSIGN_CIRCLE
          );
      }
    }

    if (next.removeProposalDefinition) {
      if (!formattedProposals.REMOVE_CIRCLE) {
        formattedProposals[PROPOSALS.REMOVE_CIRCLE] = {
          [circleIds[index]]: proposalValidationAndFormat(
            circleIds,
            next.removeProposalDefinition,
            PROPOSALS.REMOVE_CIRCLE
          ),
        };
      } else {
        formattedProposals.REMOVE_CIRCLE[circleIds[index]] =
          proposalValidationAndFormat(
            circleIds,
            next.removeProposalDefinition,
            PROPOSALS.REMOVE_CIRCLE
          );
      }
    }

    const circle: Circle = {
      id: circleIds[index],
      name: next.name,
      allowedActions: next.allowedActions,
      allowedProposals,
      hierarchy: next.hierarchy,
      derivedFrom: next.derivedFrom ?? undefined,
      ...(next.accessLevel === "inherit"
        ? {
            accessLevel: next.accessLevel,
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            inheritGovernanceId: next.inheritGovernanceId!,
          }
        : next.accessLevel === "open"
        ? {
            accessLevel: next.accessLevel,
            autoJoin: next.autoJoin,
          }
        : {
            accessLevel: next.accessLevel,
          }),
    };

    if (next.hierarchy) {
      [...next.hierarchy.exclusions, next.hierarchy.tier].forEach((tier) => {
        if (!hierarchy.has(tier))
          throw new CommonError("tier not specified in governance", {
            circle: next,
            tier,
            hierarchy,
          });
      });
    }

    return { ...prev, [index]: circle };
  }, {});

  (Object.keys(proposals) as Array<keyof typeof proposals>).forEach(
    (proposalKey) => {
      const proposal = proposals[proposalKey];
      if (!proposal)
        throw new CommonError("Proposal is undefined on governance!", {
          actions,
          proposals,
          circles,
          proposalKey,
        });

      switch (proposalKey) {
        case PROPOSALS.MEMBER_ADMITTANCE:
          formattedProposals.MEMBER_ADMITTANCE = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.MEMBER_ADMITTANCE
          );
          break;
        case PROPOSALS.FUNDS_ALLOCATION:
          formattedProposals.FUNDS_ALLOCATION = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.FUNDS_ALLOCATION
          );
          break;
        case PROPOSALS.SURVEY:
          formattedProposals.SURVEY = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.SURVEY
          );
          break;
        case PROPOSALS.CREATE_CIRCLE:
          formattedProposals.CREATE_CIRCLE = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.CREATE_CIRCLE
          );
          break;
        case PROPOSALS.DELETE_COMMON:
          formattedProposals.DELETE_COMMON = proposalValidationAndFormat(
            circleIds,
            proposal,
            PROPOSALS.DELETE_COMMON
          );
          break;
        default:
          throw new CommonError("Unimplemented proposalkey!", {
            proposalKey,
            actions,
            proposals,
            circles,
          });
      }
    }
  );

  return { circles: formattedCircles, proposals: formattedProposals };
}
