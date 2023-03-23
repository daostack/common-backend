import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db/proposals';
import { ProposalsCollection } from '../../db/proposals/ProposalsCollection';
import { MemberAdmittance } from '../../../shared/interfaces/governance/proposals/MemberAdmittance';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { MemberAdmittanceArgs } from '../../../shared/schemas/governance/memberAdmittance';
import { ArgumentError, CommonError } from '../../../util/errors';
import { isCommonMember } from '../../../commons/business';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { genericWhere } from '../../../util/db/genericWhere';
import { cardDb } from '../../../payments/db/cards';
import { db } from '../../../settings';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';


export const createMemberAdmittance = async (payload: MemberAdmittanceArgs) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links,
        feeMonthly,
        feeOneTime,
        fromSupportersFlow,
        userWhatsapp,
        receiveEmails,
        circleVisibility,
    } = payload;

    const governance = await governanceDb.get({ commonId }, true)


    if (governance?.proposals?.MEMBER_ADMITTANCE) {

        const {
            proposals:
            {
                MEMBER_ADMITTANCE:
                { global,
                    local: { defaultCircle, optimisticAdmittance },
                    limitations
                }
            }
        } = governance

        if (await isCommonMember(commonId, proposerId, false))
            throw new CommonError(
                'User tried to create join request in common, that is a member of',
                {
                    userMessage: 'Cannot create join request for commons, that you are a member of',
                    statusCode: STATUS_CODES.BadRequest,
                    payload,
                },
            );

        const activeUserJoinRequest = await genericWhere(ProposalsCollection, {
            type: PROPOSALS.MEMBER_ADMITTANCE,
            data: {
                args: {
                    proposerId,
                    commonId
                }
            },
            state: PROPOSAL_STATE.VOTING
        })

        if (activeUserJoinRequest.length)
            throw new CommonError(
                'User with ongoing member admittance request tried to create new one',
                {
                    userMessage: 'You can only have one active member admittance request per common',
                    statusCode: STATUS_CODES.BadRequest,
                    activeUserJoinRequest
                }
            );

        let requiresCard = false;

        if (limitations?.minFeeMonthly?.amount) {
            if (!feeMonthly || feeMonthly < limitations.minFeeMonthly)
                throw new ArgumentError('feeMonthly', { feeMonthly, minFeeMonthly: limitations.minFeeMonthly })
            requiresCard = true
        }

        if (limitations?.minFeeOneTime?.amount) {
            if (!feeOneTime || feeOneTime < limitations.minFeeOneTime)
                throw new ArgumentError('minFeeOneTime', { feeOneTime, minFeeOneTime: limitations.minFeeOneTime })
            requiresCard = true
        }

        if (requiresCard && limitations.paymentMustGoThrough) {
            if (!(await cardDb.getMany({ ownerId: proposerId })).length) throw new CommonError("User doesnt have card", payload)
        }

        const memberAdmittance = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    title,
                    description,
                    images,
                    files,
                    links,
                    feeMonthly,
                    feeOneTime,
                    circleVisibility,
                },
            },
            local: {
                defaultCircle,
                optimisticAdmittance
            },
            global,
            limitations,
            type: PROPOSALS.MEMBER_ADMITTANCE
        }) as MemberAdmittance;

        await createEvent({
            userId: proposerId,
            objectId: memberAdmittance.id,
            type: EVENT_TYPES.REQUEST_TO_JOIN_CREATED,
        });

        await createCommonFeedObject(EVENT_TYPES.REQUEST_TO_JOIN_CREATED, memberAdmittance.id)

        if (fromSupportersFlow) {
            await db.collection(COLLECTIONS.SupportersFlowTracker).doc().set({
                memberAdmittaceProposalId: memberAdmittance.id,
                completed: false,
                userWhatsapp,
                receiveEmails
            })
        }

        return memberAdmittance;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }
};
