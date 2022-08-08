import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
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
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';
import { commonsDb } from '../../../commons/db';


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

    const { proposals: { FUNDS_ALLOCATION: { global, limitations, local } } } = await governanceDb.get({ commonId })

    if (amount > 0) {
        const bankAccountDetails = await BankAccountDetailsDb.get(proposerId)
        if (!bankAccountDetails) throw new CommonError("can't create funding proposal without bank account details",
            { payload, errorCode: ERROR_CODES.PayMeErrorSellerRejected })

        const seller = await sellerDb.get({ userId: proposerId }, false)
        if (seller?.status == SELLER_STATUSES.REJECTED) {
            throw new CommonError("cant create funding proposal since the seller is rejected", { payload, })
        }
    }

    const common = await commonsDb.get(commonId, true)

    if (amount && common.balance < amount)
        throw new CommonError("cant create funds allocation proposal with amount lower than common balance", { amount })

    const fundingAllocation = await proposalsDb.add({
        data: {
            votingExpiresOn: global.discussionDuration ? null : firestore.Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
            discussionExpiresOn: global.discussionDuration ? firestore.Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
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
