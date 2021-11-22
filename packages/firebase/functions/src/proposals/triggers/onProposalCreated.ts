import * as functions from 'firebase-functions';
import { IProposalEntity } from '@common/types';

import { Collections } from '../../constants';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';

export const onProposalCreated = functions.firestore
  .document(`/${Collections.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposalEntity;

    await forceCommonUpdatedAt(proposal.commonId);
  });
