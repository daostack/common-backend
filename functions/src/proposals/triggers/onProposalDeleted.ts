import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs';
import { COLLECTIONS , PROPOSALS } from '../../shared/enums';
import { Proposal } from '../../shared/interfaces';
import { countProposals } from '../business/proposals/updateCommonProposalCount';
import { runTriggerMiddlewares } from '../../util';

export const onProposalDeleted = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) =>
    runTriggerMiddlewares(async () => {
      const proposal = proposalSnap.data() as Proposal;
      if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) {
        await countProposals(proposal.data.args.commonId, -1);
      }
    })
  );
