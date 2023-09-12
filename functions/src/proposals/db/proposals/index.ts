import { addProposal } from "./add";
import { getProposal } from "./get";
import { updateProposal, updateProposalTransactional } from "./update";
import { deleteProposal } from "./delete";

export const proposalsDb = {
  add: addProposal,
  get: getProposal,
  update: updateProposal,
  delete: deleteProposal,

  transactional: {
    update: updateProposalTransactional,
  },
};
