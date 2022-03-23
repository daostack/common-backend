import { FUNDING_REQUEST_STATE } from '../../../shared/enums/FUNDING_REQUEST_STATE';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';
import { PROPOSAL_FUNDING_STATE } from '../../../shared/enums/PROPOSAL_FUNDING_STATE';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { createPayoutLog } from '../../../payoutLogs/business';
import { proposalsDb } from '../../db';
import { commonsDb } from '../../../commons/db';
import { updateCommonBalance } from '../../../commons/business';
import { CommonError } from '../../../util/errors';

export const beginProposalFunding = async (proposalId: string): Promise<void> => {
  const proposal = await proposalsDb.get(proposalId);
  const common = await commonsDb.get(proposal.commonId);

  createPayoutLog(
    {
      proposalId,
      description: 'Begin proposal funding',
    }
  );

  if (proposal.type !== PROPOSAL_TYPES.FUNDING_REQUEST)
    throw new CommonError('Only funding proposal can be funded');

  if (proposal.state !== FUNDING_REQUEST_STATE.PASSED)
    throw new CommonError('Only passed proposal can be funded');

  if (proposal.fundingRequest.funded)
    throw new CommonError('The proposal is already funded');

  if (common.balance < proposal.fundingRequest.amount)
    throw new CommonError(
      `Proposal with id ${proposal.id} cannot be funded, because the common does not have enough balance!`
    );

  createPayoutLog(
    {
      proposalId,
      description: 'Trying to update common balance',
    }
  );

  await updateCommonBalance(proposal.commonId, proposal.fundingRequest.amount * -1);

  createPayoutLog(
    {
      proposalId,
      description: 'Common balance updated successfully',
    }
  );

  await proposalsDb.update(
    {
      id: proposal.id,
      fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_UPLOAD,
      fundingState: PROPOSAL_FUNDING_STATE.IN_PROGRESS,
    }
  );
};
