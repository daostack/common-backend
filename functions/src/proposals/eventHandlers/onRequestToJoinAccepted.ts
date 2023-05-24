import { addCommonMemberByProposalId } from '../../commons/business';
import {  EVENT_TYPES } from '../../shared/enums';
import { IEvent } from '../../shared/interfaces';

export const onRequestToJoinAccepted = async (event: Omit<IEvent, 'type'> & { type: EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED }) => {
    const proposalId = event.objectId;
    if (!proposalId) return;
    return addCommonMemberByProposalId(proposalId);
}
