import { InferType } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const deleteCommonArgs = basicArgsProposal.shape({});

export type DeleteCommonArgs = InferType<typeof deleteCommonArgs>;
