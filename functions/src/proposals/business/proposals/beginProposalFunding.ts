import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { proposalsDb } from '../../db/proposals';
import { commonsDb } from '../../../commons/db/common';
import { CommonError } from '../../../util/errors';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { addReserveRemoveBalance } from '../../../commons/business/balance/addReserveRemoveBalance';
import { ALLOCATE_FUNDS_TO } from '../../../shared/schemas/governance/fundsAllocation';
import { addBalance } from '../../../commons/business/balance/addBalance';
import { removeBalance } from '../../../commons/business/balance/removeBalance';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

export const beginProposalFunding = async (proposalId: string, manager: TransactionManager) => {
  const proposal = await proposalsDb.get(proposalId, true, manager) as FundsAllocation;
  const common = await commonsDb.get(proposal.data.args.commonId, true, manager);

  logger.notice({ proposalId, description: 'Begin proposal funding', data: { proposal } })

  let error = ''

  if (proposal.type !== PROPOSALS.FUNDS_ALLOCATION) {
    error = 'Only FUNDS_ALLOCATION proposal can be funded'

  } else if (proposal.state !== PROPOSAL_STATE.PASSED) {
    error = 'Only PASSED proposal can be funded'

  } else if (common.balance < proposal.data.args.amount) {
    error = `Proposal with id ${proposal.id} cannot be funded, because the common does not have enough balance!`
  }

  if (error) {
    logger.error({ proposalId, description: 'update common balance error', data: { error } })
    throw new CommonError(error)
  }

  if (proposal.data.args.to === ALLOCATE_FUNDS_TO.subcommon &&
    proposal.data.args.subcommonId) {
    await removeBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount }, manager)
    await addBalance({ commonId: proposal.data.args.subcommonId, amount: proposal.data.args.amount }, manager)

    return await proposalsDb.update(
      proposal.id,
      {
        data: {
          tracker: {
            status: FUNDING_ALLOCATION_STATUS.COMPLETED
          }
        },
        state: PROPOSAL_STATE.COMPLETED
      },
      manager
    );
  }

  await addReserveRemoveBalance({ commonId: proposal.data.args.commonId, amount: proposal.data.args.amount }, manager);

  const updatedProposal = await proposalsDb.update(
    proposal.id,
    {
      data: {
        tracker: {
          status: FUNDING_ALLOCATION_STATUS.PENDING_INVOICE_UPLOAD
        }
      },
    },
    manager
  );

  logger.notice({ description: 'Common balance updated successfully', data: { proposal: updatedProposal }, proposalId })

};
