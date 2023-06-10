import { InferType, string, object } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const assignCircleActionArgs = object({
  circleId: string().uuid().required(),
  commonId: string().uuid().required(),
  userId: string().required(),
});

export const assignCircleArgs = basicArgsProposal.concat(
  assignCircleActionArgs
);

export type AssignCircleActionArgs = InferType<typeof assignCircleActionArgs>;

export type AssignCircleArgs = InferType<typeof assignCircleArgs>;
