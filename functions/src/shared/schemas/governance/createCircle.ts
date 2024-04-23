import { InferType, array, string, object, boolean } from "yup";
import { PROPOSALS } from "../../enums";
import { basicArgsProposal } from "./basicArgsProposal";
import { circle } from "./governanceTemplate/circles";
import {
  assignCircleProposalDefinition,
  removeCircleProposalDefinition,
  globalProposalRules,
  weightById,
  allowedProposals,
  circleIds,
} from "./governanceTemplate/proposals";

export const createCircleActionArgs = object({
  commonId: string().uuid().required(),

  circleDefinition: circle
    .shape({
      assignProposalDefinition: assignCircleProposalDefinition
        .shape({
          global: globalProposalRules.shape({
            weights: array().of(weightById).min(1).required(),
          }),
        })
        .default(undefined)
        .optional(),

      removeProposalDefinition: removeCircleProposalDefinition
        .shape({
          global: globalProposalRules.shape({
            weights: array().of(weightById).min(1).required(),
          }),
        })
        .default(undefined)
        .optional(),

      allowedProposals: allowedProposals
        .shape({
          [PROPOSALS.ASSIGN_CIRCLE]: circleIds,
          [PROPOSALS.REMOVE_CIRCLE]: circleIds,
          selfAssign: boolean(),
          selfRemove: boolean(),
        })
        .required(),

      accessLevel: string()
        .oneOf(["public", "inherit", "open", "close", "secret"])
        .required(),

      inheritFrom: object({
        governanceId: string().required(),
        circleId: string().required(),
      })
        .optional()
        .default(undefined),
    })
    .required(),

  existingCircleChanges: array()
    .of(
      object({
        id: string().uuid().required(),
        allowedAssignProposal: boolean().required(),
        allowedRemoveProposal: boolean().required(),
        assignProposalWeights: boolean().required(),
        removeProposalWeights: boolean().required(),
      })
    )
    .max(32)
    .default([]),

  includeInProposals: array()
    .of(string().oneOf(Object.values(PROPOSALS)).defined())
    .default([]),
});

export const createCircleArgs = basicArgsProposal
  .concat(createCircleActionArgs)
  .noUnknown(true);

export type CreateCircleActionArgs = InferType<typeof createCircleActionArgs>;

export type CreateCircleArgs = InferType<typeof createCircleArgs>;
