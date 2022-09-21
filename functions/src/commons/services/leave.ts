import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';
import { commonsDb } from '../db';
import { SubscriptionsCollection } from '../../subscriptions/db/SubscriptionsCollection';
import { removeCommonMember } from '../business/removeCommonMember'
import { cancelSubscription } from '../../subscriptions/business';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { genericWhere } from '../../util/db/genericWhere';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection"
import { CommonError } from '../../util/errors';
import { governanceDb } from '../../governance/db';
import { isMatch, merge } from 'lodash';
import { AllowedActions, AllowedProposals, Circle } from '../../shared/interfaces/governance/Circles';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { proposalsDb } from '../../proposals/db/proposals';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';


/**
 * Leave the common
 * @param payload.commonId - the common id
 * @param payload.userId - the current user
 * @return true if success, error if error
 */

export const leave = async (payload: LeaveCommonPayload): Promise<boolean> => {
    const { userId, commonId } = payload;

    const common = await commonsDb.get(commonId, true)
    const governance = await governanceDb.get({ commonId }, true)

    const commonMembers = (await CommonMembersSubcollection(commonId).get()).docs

    if (commonMembers.length === 1) {
        if (commonMembers[0].data().userId === userId)
            throw new CommonError("As the only member in the common, you can only delete it", { commonId, userId })
    }

    const commonMember = (await CommonMembersSubcollectionDb.get({ commonId, userId }, true))

    const circlesIds = Object.values(commonMember.circles.map);

    const circlesWithMembersAfterLeaveUnfiltered = await Promise.all(Object.values(governance.circles).map(async (circle) => {
        const { id } = circle

        const circleMembers = [...commonMembers.map(e => e.data())].filter(e => Object.values(e.circles.map).find(t => t === id))

        if (circlesIds.find(circleId => circleId === id)) circleMembers.pop()

        if (circleMembers.length) return circle
        else return undefined
    }))


    const circlesWithMembersAfterLeave = circlesWithMembersAfterLeaveUnfiltered.filter(el => el !== undefined) as Circle[]

    const { allowedActions, allowedProposals } = circlesWithMembersAfterLeave.reduce((prev, next) => {
        return {
            allowedActions: merge(prev.allowedActions, next.allowedActions),
            allowedProposals: merge(prev.allowedProposals, next.allowedProposals),
        }
    }, { allowedActions: {}, allowedProposals: {} })

    if (!Object.values(commonMember.circles.map).every(id => circlesWithMembersAfterLeave.find(circle => circle.id === id))) {
        const requiredActions: AllowedActions = {
            [ACTIONS.CREATE_PROPOSAL]: true,
            [ACTIONS.CREATE_VOTE]: true,
            [ACTIONS.CREATE_DISCUSSION]: true,
            [ACTIONS.CREATE_MESSAGE]: true,
            [ACTIONS.REPORT_PROPOSAL]: true,
            [ACTIONS.REPORT_MESSAGE]: true,
            [ACTIONS.REPORT_DISCUSSION]: true,
            [ACTIONS.RECEIVE_FUNDS]: true,
            [ACTIONS.CONTRIBUTE]: true,
            [ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION]: true,
            [ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION]: true,
            [ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION]: true,
            [ACTIONS.DELETE_DISCUSSION]: true,
            [ACTIONS.DELETE_MESSAGE]: true,
        }

        const requiredProposals: AllowedProposals = {
            [PROPOSALS.MEMBER_ADMITTANCE]: true,
            [PROPOSALS.FUNDS_ALLOCATION]: true,
            [PROPOSALS.ASSIGN_CIRCLE]: {
                ...Object.values(governance.circles).reduce((prev, next) => {
                    return { ...prev, [next.id]: true }
                }, {})
            },
            [PROPOSALS.CREATE_CIRCLE]: true
        }

        if (!isMatch(allowedActions, requiredActions) || !isMatch(allowedProposals, requiredProposals))
            throw new CommonError("Required actions and proposals must be available to remaining common members",
                { requiredProposals, requiredActions, allowedActions, allowedProposals, commonId, userId })
    }

    const userSubs = await genericWhere<Subscription>(SubscriptionsCollection,
        {
            userId,
            commonId,
            status: [SUBSCRIPTION_STATUS.Active, SUBSCRIPTION_STATUS.PaymentFailed]
        }
    )

    const activeProposals = [
        ...await genericWhere(ProposalsCollection,
            {
                data: { args: { proposerId: userId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.ASSIGN_CIRCLE,
                data: { args: { userId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.REMOVE_CIRCLE,
                data: { args: { userId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.FUNDS_ALLOCATION,
                data: { args: { otherMemberId: userId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            }),
    ]

    await Promise.all(activeProposals.map(async proposal => {
        await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.RETRACTED })
    }))

    for await (const sub of userSubs) {
        await cancelSubscription(sub, SUBSCRIPTION_STATUS.CanceledByUser)
    }

    // remove member from common
    await removeCommonMember(common, userId)

    // fire the event
    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    });

    return true

};
