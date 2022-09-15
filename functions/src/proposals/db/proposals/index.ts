import { addProposal } from './add';
import { getProposal, getProposalTransactional } from './get';
import { updateProposal, updateProposalTransactional } from './update';
import { deleteProposal } from './delete';


export const proposalsDb = {
    add: addProposal,
    get: getProposal,
    update: updateProposal,
    delete: deleteProposal,

    transactional: {
        get: getProposalTransactional,
        update: updateProposalTransactional,
    },
};
