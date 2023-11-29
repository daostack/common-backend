import { InferType, object, string } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const deleteCommonArgs = basicArgsProposal.shape({});

export type DeleteCommonArgs = InferType<typeof deleteCommonArgs>;

export const deleteCommonActionArgs = object({
  commonId: string().required(),
  userId: string().required(),
});

export type DeleteCommonActionArgs = InferType<typeof deleteCommonActionArgs>;
