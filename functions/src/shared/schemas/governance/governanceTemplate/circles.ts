import { object, string, array, InferType, number, boolean } from "yup";
import { actions } from "./actions";
import {
  allowedProposals,
  assignCircleProposalDefinition,
  removeCircleProposalDefinition,
} from "./proposals";

export const circle = object({
  id: string().optional(),
  name: string().required(),
  allowedActions: actions.required(),
  allowedProposals: allowedProposals.required(),
  assignProposalDefinition: assignCircleProposalDefinition
    .default(undefined)
    .optional(),
  removeProposalDefinition: removeCircleProposalDefinition
    .default(undefined)
    .optional(),
  hierarchy: object({
    tier: number().integer().min(0).required(),
    exclusions: array().of(number().integer().min(0).required()).default([]),
  }).nullable(),
  accessLevel: string()
    .oneOf(["open", "close", "secret", "public", "inherit"])
    .required(),
  inheritFrom: object({
    governanceId: string().required(),
    circleId: string().required(),
  })
    .optional()
    .default(undefined),
  autoJoin: boolean().optional().default(undefined),
  derivedFrom: object({
    governanceId: string().required(),
    circleId: string().required(),
  })
    .optional()
    .default(undefined),
}).noUnknown(true);

export const circles = array().of(circle).min(1).max(32).required();

export interface CircleCreate extends InferType<typeof circle> {}

export interface CirclesCreate extends InferType<typeof circles> {}
