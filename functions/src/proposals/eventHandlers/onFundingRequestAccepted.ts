import {  EVENT_TYPES } from '../../shared/enums';
import { IEvent } from '../../shared/interfaces';
import { beginProposalFunding } from '../business';

export const onFundingRequestAccepted = async (event: Omit<IEvent, 'type'> & { type: EVENT_TYPES.FUNDING_REQUEST_ACCEPTED }) => {
    const proposalId = event.objectId;
    if (!proposalId) return;
    return beginProposalFunding(proposalId);
}
