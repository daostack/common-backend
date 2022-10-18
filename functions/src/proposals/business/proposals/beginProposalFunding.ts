import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { createPayoutLog } from '../../../payoutLogs/business';
import { proposalsDb } from '../../db/proposals';
import { commonsDb } from '../../../commons/db';
import { CommonError } from '../../../util/errors';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { addReserveRemoveBalance } from '../../../commons/business/balance/addReserveRemoveBalance';
import { ALLOCATE_FUNDS_TO } from '../../../shared/schemas/governance/fundsAllocation';
import { addBalance } from '../../../commons/business/balance/addBalance';
import { removeBalance } from '../../../commons/business/balance/removeBalance';

export const beginProposalFunding = async (proposalId: string) => {
  const proposal = await proposalsDb.get(proposalId, true) as FundsAllocation;
  const common = await commonsDb.get(proposal.data.args.commonId, true);

  createPayoutLog({ proposalId, description: 'Begin proposal funding', data: { proposal } })

  let error = ''

  if (proposal.type !== PROPOSALS.FUNDS_ALLOCATION) {
    error = 'Only FUNDS_ALLOCATION proposal can be funded'

  } else if (proposal.state !== PROPOSAL_STATE.PASSED) {
    error = 'Only PASSED proposal can be funded'

  } else if (common.balance < proposal.data.args.amount) {
    error = `Proposal with id ${proposal.id} cannot be funded, because the common does not have enough balance!`
  }

  if (error) {
    createPayoutLog({ proposalId, description: 'update common balance error', data: { error } })
    throw new CommonError(error)
  }

  if (proposal.data.args.to === ALLOCATE_FUNDS_TO.subcommon &&
    proposal.data.args.subcommonId) {
    await removeBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount })
    await addBalance({ commonId: proposal.data.args.subcommonId, amount: proposal.data.args.amount })

    return await proposalsDb.update(
      proposal.id,
      {
        data: {
          tracker: {
            status: FUNDING_ALLOCATION_STATUS.COMPLETED
          }
        },
        state: PROPOSAL_STATE.COMPLETED
      }
    );
  }

  await addReserveRemoveBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount });

  const updatedProposal = await proposalsDb.update(
    proposal.id,
    {
      data: {
        tracker: {
          status: FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_UPLOAD
        }
      },
    }
  );

  createPayoutLog({ description: 'Common balance updated successfully', data: { proposal: updatedProposal }, proposalId })

};
