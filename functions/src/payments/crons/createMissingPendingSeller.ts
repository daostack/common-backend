import * as functions from 'firebase-functions';
import { VPC_CONNECTOR, regions } from '../../shared/configs/RUNTIME_OPTIONS';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { createSeller } from '../business/payme/payOut/createSeller';
import { createSellerDraft } from '../business/payme/payOut/createSellerDraft';
import { BankAccountDetailsDb } from '../db/bankAccountDetails';
import { SellersCollection } from '../db/sellers/SellersCollection';
import { genericWhere } from '../../util/db/genericWhere';
import { FUNDING_ALLOCATION_STATUS } from '../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { ALLOCATE_FUNDS_TO } from '../../shared/schemas/governance/fundsAllocation';
import { CommonError } from '../../util/errors';


export const createMissingPendingSeller = functions.region(...regions).runWith(VPC_CONNECTOR).pubsub
    .schedule('*/15 * * * *') // every 15 minutes
    .onRun(async () => {
        const pendingSellerProposals = await genericWhere<Proposal>(ProposalsCollection,
            {
                type: PROPOSALS.FUNDS_ALLOCATION,
                state: PROPOSAL_STATE.PASSED,
                data: { tracker: { status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL } }
            }) as FundsAllocation[]

        if (pendingSellerProposals.length) {
            for await (const proposal of pendingSellerProposals) {
                let userId: string;

                if (proposal.data.args.to === ALLOCATE_FUNDS_TO.otherMember &&
                    proposal.data.args.otherMemberId) userId = proposal.data.args.otherMemberId
                else if (proposal.data.args.to === ALLOCATE_FUNDS_TO.proposer &&
                    proposal.data.args.proposerId) userId = proposal.data.args.proposerId
                else throw new CommonError("userId is not defined for createMissingPendingSeller", proposal)

                const [seller] = (await SellersCollection.where('userId', '==', userId).get()).docs

                if (!seller?.exists) {
                    const bankAccountDetails = await BankAccountDetailsDb.get(userId)

                    if (bankAccountDetails) {
                        await createSellerDraft(userId);
                        await createSeller(userId)
                    }
                }
            }
        }
    });

