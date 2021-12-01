import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';
import { IProposal } from '../../shared/interfaces/IProposal';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;

    await forceCommonUpdatedAt(proposal.commonId);
  });
