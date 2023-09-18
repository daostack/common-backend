import * as yup from "yup";
import { basicArgsProposal } from "../../../shared/schemas";
import { Proposal } from "../../../shared/interfaces";
import { proposalsDb } from "../../db/proposals";

export const editArgsPayload = basicArgsProposal.pick([
  "description",
  "images",
  "links",
  "files",
]);

export type EditArgsPayload = yup.InferType<typeof editArgsPayload>;

export const editProposalArgs = async (
  proposal: Proposal,
  args: EditArgsPayload
) => {
  return await proposalsDb.update(proposal.id, {
    "data.args.description": args.description,
    "data.args.images": args.images,
    "data.args.links": args.links,
    "data.args.files": args.files,
  });
};
