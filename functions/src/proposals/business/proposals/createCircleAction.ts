import { v4 } from "uuid";
import { governanceDb } from "../../../governance/db";
import { db } from "../../../settings";
import { EVENT_TYPES, PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import {
  CreateCircle,
  AllowedProposals,
  CirclesMap,
  GovDefinitionAssignCircle,
  GovDefinitionRemoveCircle,
  Proposals,
  AssignCircle,
  Circle,
  Governance,
} from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
} from "../../../util/db";
import {
  findGovCircleWithIndex,
  setCircleByBinaryIndex,
  SET_CIRCLES_BINARY_ACTION,
} from "../../../util/helpers";
import { proposalsDb } from "../../db/proposals";
import { validateCreateCircle } from "./validateCreateCircle";
import { RecursivePartial } from "../../../shared/utils";
import { CommonError } from "../../../util/errors";
import { circleIndexGuard } from "../../../util/circleIndexGuard";
import {
  CreateCircleActionArgs,
  assignCircleProposalDefinition,
  removeCircleProposalDefinition,
} from "../../../shared/schemas";
import {
  C,
  proposalValidationAndFormat,
} from "../../../governance/business/proposalValidationAndFormat";
import { isDefined } from "../../../util/isDefined";

export const createCircleAction = async (
  args: CreateCircleActionArgs,
  dbConfig: DbOperationConfig
) => {
  const {
    circleDefinition,
    existingCircleChanges,
    commonId,
    includeInProposals,
  } = args;

  const governance = await governanceDb.get({ commonId }, true, dbConfig);

  validateCreateCircle(governance, args);

  const modifiedCircles = Object.assign({}, governance.circles);

  const generatedAssignRemoveProposals: AllowedProposals = {};
  let inheritCircleData:
    | {
        accessLevel: "inherit";
        inheritFrom: {
          governanceId: string;
          circleId: string;
        };
      }
    | {
        accessLevel: Exclude<Circle["accessLevel"], "inherit">;
      };
  if (circleDefinition.accessLevel === "inherit") {
    if (!circleDefinition.inheritFrom) {
      throw new CommonError("Missing inheritFrom", {
        circleDefinition,
      });
    }
    inheritCircleData = {
      accessLevel: circleDefinition.accessLevel,
      inheritFrom: circleDefinition.inheritFrom,
    };
  } else {
    inheritCircleData = {
      accessLevel: circleDefinition.accessLevel,
    };
  }

  const newCircle: Circle = {
    name: circleDefinition.name,
    allowedActions: circleDefinition.allowedActions,
    allowedProposals: generatedAssignRemoveProposals,
    hierarchy: null,
    id: v4(),
    derivedFrom: undefined,
    ...inheritCircleData,
  };

  const newCircleIndex = circleIndexGuard(
    Math.max(...Object.keys(governance.circles).map(Number)) + 1
  );

  modifiedCircles[newCircleIndex] = newCircle;

  Object.entries(circleDefinition.allowedProposals).forEach(([key, value]) => {
    const proposalKey = key as PROPOSALS;

    if (
      proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
      proposalKey === PROPOSALS.REMOVE_CIRCLE
    ) {
      const circleIds = value as string[];

      const circlePermissions: Partial<Record<string, true>> = {};

      circleIds.forEach((id) => {
        circlePermissions[id] = true;
      });

      if (
        proposalKey === PROPOSALS.ASSIGN_CIRCLE &&
        circleDefinition.allowedProposals?.selfAssign
      )
        circlePermissions[newCircle.id] = true;
      if (
        proposalKey === PROPOSALS.REMOVE_CIRCLE &&
        circleDefinition.allowedProposals?.selfRemove
      )
        circlePermissions[newCircle.id] = true;

      generatedAssignRemoveProposals[proposalKey] = circlePermissions;
    } else {
      generatedAssignRemoveProposals[proposalKey] = true;
    }
  });

  // if proposal to change has one weight, add the index to the binary

  const newProposalWeights: RecursivePartial<Proposals> = {};

  includeInProposals.forEach((proposalKey: PROPOSALS) => {
    if (
      proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
      proposalKey === PROPOSALS.REMOVE_CIRCLE
    )
      return;
    const currentProposalDefinition = governance.proposals[proposalKey];

    if (typeof currentProposalDefinition === "undefined")
      throw new CommonError("Proposal wasnt found on gov!", proposalKey);
    const {
      global: { weights },
    } = currentProposalDefinition;

    if (weights.length > 1)
      throw new CommonError(
        "Cannot change circle weight calculation for non 100% weight definition",
        {
          proposalKey,
          args,
        }
      );

    const { newCircles } = setCircleByBinaryIndex({
      govCircles: modifiedCircles,
      index: newCircleIndex,
      commonMemberCircles: weights[0].circles.bin,
      action: SET_CIRCLES_BINARY_ACTION.ASSIGN,
    });

    newProposalWeights[proposalKey] = {
      global: { weights: [{ [newCircles.bin]: 100 }] },
    };
  });

  // define proposals for assign/remove new circle on gov if needed
  // set permissions for assign/remove new circle on members, and their circle definition
  existingCircleChanges.forEach((existingCircle) => {
    const { circle } = findGovCircleWithIndex(
      modifiedCircles,
      existingCircle.id
    );

    if (existingCircle?.allowedAssignProposal) {
      const circleAllowedProposals = circle.allowedProposals?.ASSIGN_CIRCLE;

      if (typeof circleAllowedProposals === "undefined") {
        circle.allowedProposals.ASSIGN_CIRCLE = { [newCircle.id]: true };
      } else {
        circleAllowedProposals[newCircle.id] = true;
      }
    }

    if (existingCircle?.allowedRemoveProposal) {
      const circleAllowedProposals = circle.allowedProposals?.REMOVE_CIRCLE;

      if (typeof circleAllowedProposals === "undefined") {
        circle.allowedProposals.REMOVE_CIRCLE = { [newCircle.id]: true };
      } else {
        circleAllowedProposals[newCircle.id] = true;
      }
    }

    if (existingCircle?.assignProposalWeights) {
      const currentProposalDefinition = governance.proposals.ASSIGN_CIRCLE;

      if (typeof currentProposalDefinition === "undefined")
        throw new CommonError("Proposal wasnt found on gov!", {
          type: PROPOSALS.ASSIGN_CIRCLE,
          existingCircle,
        });
      if (typeof currentProposalDefinition[circle.id] === "undefined")
        throw new CommonError("Proposal wasnt found on gov!", {
          type: PROPOSALS.ASSIGN_CIRCLE,
          existingCircle,
        });
      const {
        global: { weights },
      } = currentProposalDefinition[circle.id] as AssignCircle;

      if (weights.length > 1)
        throw new CommonError(
          "Cannot change circle weight calculation for non 100% weight definition",
          {
            proposalKey: PROPOSALS.ASSIGN_CIRCLE,
            args,
          }
        );

      const { newCircles } = setCircleByBinaryIndex({
        govCircles: modifiedCircles,
        index: newCircleIndex,
        commonMemberCircles: weights[0].circles.bin,
        action: SET_CIRCLES_BINARY_ACTION.ASSIGN,
      });

      if (typeof newProposalWeights.ASSIGN_CIRCLE === "undefined") {
        newProposalWeights.ASSIGN_CIRCLE = {
          [circle.id]: { global: { weights: [{ [newCircles.bin]: 100 }] } },
        };
      } else {
        newProposalWeights.ASSIGN_CIRCLE[circle.id] = {
          global: { weights: [{ [newCircles.bin]: 100 }] },
        };
      }
    }

    if (existingCircle?.removeProposalWeights) {
      const currentProposalDefinition = governance.proposals.REMOVE_CIRCLE;

      if (typeof currentProposalDefinition === "undefined")
        throw new CommonError("Proposal wasnt found on gov!", {
          type: PROPOSALS.REMOVE_CIRCLE,
          existingCircle,
        });
      if (typeof currentProposalDefinition[circle.id] === "undefined")
        throw new CommonError("Proposal wasnt found on gov!", {
          type: PROPOSALS.REMOVE_CIRCLE,
          existingCircle,
        });
      const {
        global: { weights },
      } = currentProposalDefinition[circle.id] as AssignCircle;

      if (weights.length > 1)
        throw new CommonError(
          "Cannot change circle weight calculation for non 100% weight definition",
          {
            proposalKey: PROPOSALS.REMOVE_CIRCLE,
            args,
          }
        );

      const { newCircles } = setCircleByBinaryIndex({
        govCircles: modifiedCircles,
        index: newCircleIndex,
        commonMemberCircles: weights[0].circles.bin,
        action: SET_CIRCLES_BINARY_ACTION.ASSIGN,
      });

      if (typeof newProposalWeights.REMOVE_CIRCLE === "undefined") {
        newProposalWeights.REMOVE_CIRCLE = {
          [circle.id]: {
            global: { weights: [{ circles: newCircles, value: 100 }] },
          },
        };
      } else {
        newProposalWeights.REMOVE_CIRCLE[circle.id] = {
          global: { weights: [{ circles: newCircles, value: 100 }] },
        };
      }
    }
  });

  const circlesMap: CirclesMap["map"] = Object.entries(modifiedCircles).reduce(
    (prev, [index, circle]) => ({ ...prev, [index]: circle.id }),
    {}
  );
  const reverseCirclesMap: Record<string, number> = Object.entries(
    modifiedCircles
  ).reduce((prev, [index, circle]) => ({ ...prev, [circle.id]: index }), {});

  const { assignProposalDefinition, removeProposalDefinition } =
    circleDefinition;

  let assignCircleNewCircleProposal: GovDefinitionAssignCircle | undefined;
  let removeCircleNewCircleProposal: GovDefinitionRemoveCircle | undefined;

  if (assignProposalDefinition) {
    const unformattedAssignProposalDefinition =
      await assignCircleProposalDefinition.validate({
        global: {
          ...assignProposalDefinition?.global,
          weights: assignProposalDefinition?.global.weights
            .map(({ value, circles }) => {
              return {
                circles: circles.map((circleId) => {
                  if (reverseCirclesMap[circleId])
                    return reverseCirclesMap[circleId];
                }),
                value,
              };
            })
            .filter(isDefined),
        },
        local: {},
        limitations: {},
      });
    assignCircleNewCircleProposal = proposalValidationAndFormat(
      circlesMap as C,
      unformattedAssignProposalDefinition,
      PROPOSALS.ASSIGN_CIRCLE
    );
  }

  if (removeProposalDefinition) {
    const unformattedRmoveProposalDefinition =
      await removeCircleProposalDefinition.validate({
        global: {
          ...removeProposalDefinition?.global,
          weights: removeProposalDefinition?.global?.weights
            .map(({ value, circles }) => {
              return {
                circles: circles.map((circleId) => {
                  if (reverseCirclesMap[circleId])
                    return reverseCirclesMap[circleId];
                }),
                value,
              };
            })
            .filter(isDefined),
        },
        local: {},
        limitations: {},
      });
    removeCircleNewCircleProposal = proposalValidationAndFormat(
      circlesMap as C,
      unformattedRmoveProposalDefinition,
      PROPOSALS.REMOVE_CIRCLE
    );
  }

  await governanceDb.update(
    governance.id,
    {
      circles: modifiedCircles,
      ...(assignCircleNewCircleProposal && {
        [`proposals.${PROPOSALS.ASSIGN_CIRCLE}.${newCircle.id}`]:
          assignCircleNewCircleProposal,
      }),
      ...(removeCircleNewCircleProposal && {
        [`proposals.${PROPOSALS.REMOVE_CIRCLE}.${newCircle.id}`]:
          removeCircleNewCircleProposal,
      }),
    },
    dbConfig
  );

  const newGovernance: Governance = {
    ...governance,
    circles: modifiedCircles,
    proposals: {
      ...governance.proposals,
      ...(assignCircleNewCircleProposal && {
        [PROPOSALS.ASSIGN_CIRCLE]: {
          ...governance.proposals.ASSIGN_CIRCLE,
          [newCircle.id]: assignCircleNewCircleProposal,
        },
      }),
      ...(removeCircleNewCircleProposal && {
        [PROPOSALS.REMOVE_CIRCLE]: {
          ...governance.proposals.REMOVE_CIRCLE,
          [newCircle.id]: removeCircleNewCircleProposal,
        },
      }),
    },
  };

  return [newCircle, newGovernance] as const;
};

export const executeCreateCircleProposal = async (proposalId: string) => {
  logger.notice("trying to create a new circle", { proposalId });

  try {
    await db.runTransaction(async (transaction) => {
      const dbConfig = {
        type: DbOperationType.Transaction,
        transaction,
      } as const;

      const proposal = (await proposalsDb.get(
        proposalId,
        true,
        dbConfig
      )) as CreateCircle;

      const {
        data: { args },
      } = proposal;

      await createCircleAction(args, dbConfig);

      await proposalsDb.update(
        proposal.id,
        {
          state: PROPOSAL_STATE.COMPLETED,
        },
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_COMPLETED,
          objectId: args.commonId,
          userId: proposal.data.args.proposerId,
        },
        dbConfig
      );
    });
  } catch (e) {
    logger.notice("Failed to create a new circle", { proposalId, error: e });
    await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED });

    return;
  }
};
