import { InferType, string, object } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const removeCircleActionArgs = object({
  circleId: string().uuid().required(),
  commonId: string().uuid().required(),
  userId: string().required(),
});

export const removeCircleArgs = basicArgsProposal.concat(
  removeCircleActionArgs
);

export type RemoveCircleActionArgs = InferType<typeof removeCircleActionArgs>;

export type RemoveCircleArgs = InferType<typeof removeCircleArgs>;
