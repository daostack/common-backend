import { genericWhere } from '../../util';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { governanceDb } from '../../governance/db';
import { isMatch, merge } from 'lodash';
import { AllowedActions, AllowedProposals, Circle } from '../../shared/interfaces/governance/Circles';
import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { CommonMember } from '../../shared/interfaces/commons/CommonMember';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { generateCirclesDataForCommonMember } from './generateCirclesDataForCommonMember';
import { TransactionManager } from '../../util/dbutils/TransactionManager';


export enum LEAVE_COMMON_ERRORS {
    LAST_MEMBER = 'LAST_MEMBER',
    LAST_IN_CRITICAL_CIRCLE = 'LAST_IN_CRITICAL_CIRCLE',
    USER_HAS_OPEN_PROPOSALS = 'USER_HAS_OPEN_PROPOSALS'
}

const checkIfLastMember = async (commonMembers: CommonMember[], userId: string) => {

    if (commonMembers.length === 1) {
        if (commonMembers[0].userId === userId)
            return true
    }
}

const checkIfLastInCriticalCircle = async (
    governance: Governance,
    commonMembers: CommonMember[],
    commonMember: CommonMember
) => {

    const circlesIds = commonMember.circleIds;

    const circlesWithMembersAfterLeaveUnfiltered =
        await Promise.all(Object.values(governance.circles).map(async (circle) => {
            const { id } = circle

            const circleMembers = commonMembers.filter(cm => cm.circleIds.find(circleId => circleId === id))

            if (circlesIds.find(circleId => circleId === id)) circleMembers.pop()

            if (circleMembers.length) return circle
            else return undefined
        }))


    const circlesWithMembersAfterLeave =
        circlesWithMembersAfterLeaveUnfiltered.filter(el => el !== undefined) as Circle[]

    const { allowedActions, allowedProposals } =
        circlesWithMembersAfterLeave.reduce((prev, next) => {
            return {
                allowedActions: merge(prev.allowedActions, next.allowedActions),
                allowedProposals: merge(prev.allowedProposals, next.allowedProposals),
            }
        }, { allowedActions: {}, allowedProposals: {} })

    const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)

    if (!Object.values(circlesData.circles.map).every(id =>
        circlesWithMembersAfterLeave.find(circle => circle.id === id))) {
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
            [ACTIONS.DELETE_MESSAGE]: true
        }

        const requiredProposals: AllowedProposals = {
            [PROPOSALS.MEMBER_ADMITTANCE]: true,
            [PROPOSALS.FUNDS_ALLOCATION]: true,
            [PROPOSALS.ASSIGN_CIRCLE]: {
                ...Object.values(governance.circles).reduce((prev, next) => {
                    return { ...prev, [next.id]: true }
                }, {})
            },
            [PROPOSALS.CREATE_CIRCLE]: true,
            [PROPOSALS.DELETE_COMMON]: true
        }

        if (!isMatch(allowedActions, requiredActions) || !isMatch(allowedProposals, requiredProposals))
            return true
    }

}

const checkForOpenProposals = async (commonId: string, userId: string) => {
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

    if (activeProposals.length) return true
}

export const checkLeaveCommonErrors = async (commonId: string, userId: string, manager?: TransactionManager) => {
    const errors: LEAVE_COMMON_ERRORS[] = []
    const governance = await governanceDb.get({ commonId }, true)
    const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId }, true, manager)
    const commonMember = (await CommonMembersSubcollectionDb.get({ commonId, userId }, true, manager))

    if (await checkIfLastMember(commonMembers, userId)) errors.push(LEAVE_COMMON_ERRORS.LAST_MEMBER)
    if (await checkIfLastInCriticalCircle(governance, commonMembers, commonMember)) errors.push(LEAVE_COMMON_ERRORS.LAST_IN_CRITICAL_CIRCLE)
    if (await checkForOpenProposals(commonId, userId)) errors.push(LEAVE_COMMON_ERRORS.USER_HAS_OPEN_PROPOSALS)

    return errors;
}
