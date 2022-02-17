import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { db } from "../../util";

import { addProposal } from "./addProposal";
import { deleteProposalFromDatabase } from "./deleteProposal";
import { getFundingRequest } from "./getFundingRequest";
import { getJoinRequest } from "./getJoinRequest";
import { getProposal, getProposalTransactional } from "./getProposal";
import { getProposals } from "./getProposals";
import { updateProposal, updateProposalTransactional } from "./updateProposal";

import { addVote } from "./votes/addVote";
import { deleteVoteFromDatabase } from "./votes/deleteVote";
import { getAllProposalVotes } from "./votes/getAllProposalVotes";
import { getVote } from "./votes/getVote";
import { IProposal } from "../../shared/interfaces/IProposal";
import { IVote } from "../../shared/interfaces/IVote";

export const VotesCollection = db
  .collection(COLLECTIONS.Votes)
  .withConverter<IVote>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IVote {
      return snapshot.data() as IVote;
    },
    toFirestore(
      object: IVote | Partial<IVote>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const ProposalsCollection = db
  .collection(COLLECTIONS.Proposals)
  .withConverter<IProposal>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): IProposal {
      return snapshot.data() as IProposal;
    },
    toFirestore(
      object: IProposal | Partial<IProposal>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const proposalDb = {
  addProposal,
  getProposal,
  getFundingRequest,
  getJoinRequest,
  getMany: getProposals,
  update: updateProposal,

  delete: deleteProposalFromDatabase,

  transactional: {
    get: getProposalTransactional,
    update: updateProposalTransactional,
  },
};

export const voteDb = {
  addVote,
  getVote,
  getAllProposalVotes,

  delete: deleteVoteFromDatabase,
};
