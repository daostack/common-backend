import * as functions from 'firebase-functions'
import { Timestamp } from 'firebase-admin/firestore'
import * as discussionEventHandlers from '../discussion/eventHandlers'
import * as proposalsEventHandlers from '../proposals/eventHandlers'
import * as chatEventHandlers from '../chat/eventHandlers'
import * as commonEventHandlers from '../commons/eventHandlers'
import * as paymentsEventHandlers from '../payments/eventHandlers'

import { notifyData } from '../notification/notification'
import { createNotification, genericWhere, runTriggerMiddlewares } from '../util';
import { eventData } from './event'
import { ProposalsCollection } from '../proposals/db/proposals/ProposalsCollection'
import { IEvent, MemberAdmittance, Proposal } from '../shared/interfaces'
import { COLLECTIONS, EVENT_TYPES, PROPOSALS } from '../shared/enums'
import { RUNTIME_OPTIONS } from '../shared/configs'

/**
 * COMMON_MEMBER_ADDED contains the common data and not the requestToJoin, so we
 * need to extract it fro, the common and use its id for the notification object
 * @param objectId of the event
 */
const addMemberNotification = async (event: IEvent) => {
    if (event.type === EVENT_TYPES.COMMON_MEMBER_ADDED) {
        const memberAdmittance = (await genericWhere<Proposal>(ProposalsCollection, {
            type: PROPOSALS.MEMBER_ADMITTANCE,
            data: {
                args: { commonId: event.objectId, proposerId: event.userId },
            },
        })) as MemberAdmittance[]

        return memberAdmittance[0]?.id
    }

    return event.objectId
}

const processEventObjectNotification = async (objectId: string, event: IEvent): Promise<void> => {
    const currNotifyObj = eventData[event.type]
    if (currNotifyObj) {
        const currEventObject = await currNotifyObj.eventObject(objectId)
        const userFilter = await currNotifyObj.notifyUserFilter(currEventObject)

        await createNotification({
            eventId: event.id,
            eventType: event.type,
            eventObjectId: objectId,
            userFilter,
            createdAt: Timestamp.now(),
            seen: [],
        })
    }
}

async function notifyEvent(event: IEvent) {
    if (event.type in notifyData) {
        const { objectIds } = event
        const objectId = await addMemberNotification(event)

        if (objectIds)
            await Promise.all(
                objectIds.map(async (objectId: string) => await processEventObjectNotification(objectId, event))
            )
        else if (objectId) await processEventObjectNotification(objectId, event)
    }
}

function isEventType<T extends EVENT_TYPES>(event: IEvent, type: T): event is IEvent & { type: T } {
    return event.type === type
}

const processEvent = async (event: IEvent): Promise<void> => {
    // Create Notification object based on event
    const notification = notifyEvent(event)

    try {
        if (
            isEventType(event, EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED) ||
            isEventType(event, EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED) ||
            isEventType(event, EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED) ||
            isEventType(event, EVENT_TYPES.COMMON_GOVERNANCE_UPDATED)
        ) {
            await proposalsEventHandlers.onRecalculateTotalVotingPower(event)
        } else if (isEventType(event, EVENT_TYPES.DISCUSSION_DELETED)) {
            await discussionEventHandlers.onDiscussionDeleted(event)
        } else if (isEventType(event, EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED)) {
            await proposalsEventHandlers.onRequestToJoinAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED)) {
            await proposalsEventHandlers.onDeleteCommonProposalAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.FUNDING_REQUEST_ACCEPTED)) {
            await proposalsEventHandlers.onFundingRequestAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED)) {
            await proposalsEventHandlers.onCreateCircleProposalAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED)) {
            await proposalsEventHandlers.onAssignCircleProposalAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED)) {
            await proposalsEventHandlers.onRemoveCircleProposalAccepted(event)
        } else if (isEventType(event, EVENT_TYPES.PROCESS_VOTE)) {
            await proposalsEventHandlers.onVoteChange(event)
        } else if (isEventType(event, EVENT_TYPES.CHAT_MESSAGE_CREATED)) {
            await chatEventHandlers.onChatMessageCreated(event)
        } else if (isEventType(event, EVENT_TYPES.COMMON_MEMBER_ADDED)) {
            await proposalsEventHandlers.onRecalculateTotalVotingPower(event)
            await commonEventHandlers.onCommonMemberAdded(event)
        } else if (isEventType(event, EVENT_TYPES.COMMON_MEMBER_REMOVED)) {
            await proposalsEventHandlers.onRecalculateTotalVotingPower(event)
            await commonEventHandlers.onCommonMemberRemoved(event)
        } else if (isEventType(event, EVENT_TYPES.COMMON_FEED_ITEM_DELETED)) {
            await commonEventHandlers.onFeedItemDeleted(event)
        } else if (isEventType(event, EVENT_TYPES.NEW_FEED_ITEM_CREATED)) {
            await commonEventHandlers.onNewFeedItemCreated(event)
        } else if (isEventType(event, EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED)) {
            await paymentsEventHandlers.onFundingRequestInvoicesUploaded(event)
        } else if (isEventType(event, EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED)) {
            await paymentsEventHandlers.onFundingRequestTrusteeApproved(event)
        } else if (isEventType(event, EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED)) {
            await paymentsEventHandlers.onPaymeSellerValidationApproved(event)
        }
    } finally {
        await notification
    }
}

export const commonEventListeners = functions
    .runWith({ ...RUNTIME_OPTIONS })
    .firestore.document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (snap) =>
        runTriggerMiddlewares(async () => {
        await processEvent(snap.data() as IEvent);
        })
    );
