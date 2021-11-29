import * as functions from 'firebase-functions';
import { IProposalEntity } from 'types';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposalEntity;

    await forceCommonUpdatedAt(proposal.commonId);
  });
