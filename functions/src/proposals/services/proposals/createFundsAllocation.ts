import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { FundsAllocation } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { FundsAllocationArgs } from '../../../shared/schemas/governance/fundsAllocation';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { governanceDb } from '../../../governance/db';
import { BankAccountDetailsDb } from '../../../payments/db/bankAccountDetails';
import { sellerDb } from '../../../payments/db/sellers'
import { SELLER_STATUSES } from '../../../shared/enums/SELLER_STATUSES';


export const createFundsAllocation = async (payload: FundsAllocationArgs) => {
    const {
        commonId,
        proposerId,
        amount,
        title,
        description,
        images,
        files,
        links
    } = payload;

    // Acquire the necessary data
    const common = await commonsDb.get(commonId);

    const { proposals: { FUNDS_ALLOCATION: { global, limitations, local } } } = await governanceDb.get({ commonId })

    // Check if user is member of the common
    if (!isCommonMember(commonId, proposerId))
        throw new CommonError(
            'User tried to create funding request in common, that he is not part of',
            {
                commonId: common.id,
                userId: proposerId,
                payload
            }
        );

    if (amount > 0) {
        const bankAccountDetails = await BankAccountDetailsDb.get(proposerId)
        if (!bankAccountDetails) throw new CommonError("can't create funding proposal without bank account details", { payload })
    }

    const seller = await sellerDb.get({ userId: proposerId }, false)
    if (seller?.status == SELLER_STATUSES.REJECTED) {
        throw new CommonError("cant create funding proposal since the seller is rejected", { payload })
    }

    const fundingAllocation = await proposalsDb.add({
        data: {
            expiresOn: firestore.Timestamp.fromDate(dayjs().add(global.duration, 'h').toDate()),
            args: {
                commonId,
                proposerId,
                amount,
                title,
                description,
                images,
                files,
                links
            },
            legal: {
                payoutDocs: [],
                payoutDocsUserComment: null,
                totalInvoicesAmount: null,
                payoutDocsRejectionReason: null
            },
            tracker: {
                status: FUNDING_ALLOCATION_STATUS.PENDING_PROPOSAL_APPROVAL,
                invoicesNotUploadedNotificationsCounter: 0,
                trusteeApprovedAt: null,
                withdrawnAt: null
            },
        },
        type: PROPOSALS.FUNDS_ALLOCATION,
        global,
        local,
        limitations
    }) as FundsAllocation;

    await createEvent({
        userId: proposerId,
        objectId: fundingAllocation.id,
        type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
    });

    return fundingAllocation;
};
