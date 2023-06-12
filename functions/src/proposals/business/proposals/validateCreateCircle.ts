import { ERROR_CODES, PROPOSALS } from "../../../shared/enums";
import { Governance } from "../../../shared/interfaces";
import { CreateCircleActionArgs } from "../../../shared/schemas";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers";

export const validateCreateCircle = (
  governance: Governance,
  createCirclePayload: CreateCircleActionArgs
) => {
  const { circleDefinition, existingCircleChanges, includeInProposals } =
    createCirclePayload;

  if (Object.entries(governance.circles).length >= 32)
    throw new CommonError("Circles limit reached", createCirclePayload);

  const governanceCircleIds = new Set([
    ...Object.values(governance.circles).map((circle) => circle.id),
  ]);

  // unique name
  Object.entries(governance.circles).forEach(([_key, circle]) => {
    if (circle.name.toLowerCase() === circleDefinition.name.toLowerCase())
      throw new CommonError("Name must be unique in governance circles", {
        userMessage: circleDefinition.name,
        errorCode: ERROR_CODES.ArgumentDuplicatedError,
      });
  });

  // weight ids in assign/remove exists on gov
  if (circleDefinition?.assignProposalDefinition) {
    circleDefinition.assignProposalDefinition.global.weights
      .reduce<string[]>((prev, current) => {
        return [...new Set([...prev, ...current.circles])];
      }, [])
      .forEach((circleId) => {
        if (!governanceCircleIds.has(circleId))
          throw new CommonError("circle is not defined on governance", {
            circleId,
            createCirclePayload,
          });
      });
  }

  if (circleDefinition?.removeProposalDefinition) {
    circleDefinition.removeProposalDefinition.global.weights
      .reduce<string[]>((prev, current) => {
        return [...new Set([...prev, ...current.circles])];
      }, [])
      .forEach((circleId) => {
        if (!governanceCircleIds.has(circleId))
          throw new CommonError("circle is not defined on governance", {
            circleId,
            createCirclePayload,
          });
      });
  }

  // circles in existingCircleChanges are defined by id on governance (including assign/remove proposals)
  // existingCircleChanges - allowedAssignProposal and allowedRemoveProposal should be true only if circleDefinition has assign/remove defined
  existingCircleChanges.forEach((exCircle) => {
    if (!governanceCircleIds.has(exCircle.id))
      throw new CommonError("circle is not defined on governance", {
        circleId: exCircle.id,
        createCirclePayload,
      });

    const { circle } = findGovCircleWithIndex(governance.circles, exCircle.id);

    const assignProposals = governance.proposals?.ASSIGN_CIRCLE;
    const removeProposals = governance.proposals?.REMOVE_CIRCLE;

    if (
      exCircle.assignProposalWeights &&
      typeof assignProposals !== "undefined" &&
      !assignProposals[circle.id]
    ) {
      throw new CommonError(
        "Cannot add weight to assign circle proposal for non existant proposal",
        {
          circleId: circle.id,
          createCirclePayload,
        }
      );
    }
    if (
      exCircle.removeProposalWeights &&
      typeof removeProposals !== "undefined" &&
      !removeProposals[circle.id]
    ) {
      throw new CommonError(
        "Cannot add weight to remove circle proposal for non existant proposal",
        {
          circleId: circle.id,
          createCirclePayload,
        }
      );
    }

    if (
      exCircle.allowedAssignProposal &&
      !circleDefinition.assignProposalDefinition
    ) {
      throw new CommonError(
        "Cannot add option to assign circle without having an assign circle proposal defined",
        {
          createCirclePayload,
        }
      );
    }

    if (
      exCircle.allowedRemoveProposal &&
      !circleDefinition.removeProposalDefinition
    ) {
      throw new CommonError(
        "Cannot add option to assign circle without having an assign circle proposal defined",
        {
          createCirclePayload,
        }
      );
    }
  });

  // includedInProposals types are defined in governance definition
  includeInProposals.forEach((proposalKey) => {
    if (!governance?.proposals[proposalKey])
      throw new CommonError("proposal not defined in governance", {
        proposalKey,
        createCirclePayload,
      });
  });

  // circleDefinition.allowedProposals must be contained in governance and if assign/remove circle - must be contained in the circle by id
  Object.entries(circleDefinition.allowedProposals).forEach(
    ([proposalKey, value]) => {
      const castedProposalKey = proposalKey as PROPOSALS;

      if (
        proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
        proposalKey === PROPOSALS.REMOVE_CIRCLE
      ) {
        if (Array.isArray(value)) {
          value.forEach((circleId) => {
            findGovCircleWithIndex(governance.circles, circleId);
            const proposal = governance.proposals[proposalKey];
            const hasProposalDefinition =
              proposalKey === PROPOSALS.ASSIGN_CIRCLE
                ? !!circleDefinition.assignProposalDefinition
                : !!circleDefinition.removeProposalDefinition;
            if (!hasProposalDefinition && (!proposal || !proposal[circleId]))
              throw new CommonError("proposal not defined on governance", {
                proposalKey,
                createCirclePayload,
              });
          });
        }
      } else if (!governance.proposals[castedProposalKey]) {
        throw new CommonError(
          "Cannot allow proposal if doesnt exist on governance",
          {
            proposalKey,
            createCirclePayload,
          }
        );
      }
    }
  );
};
