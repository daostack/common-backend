import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { addCommonMemberByProposalId } from '../../commons/business/addCommonMemberByProposalId';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import {
  beginProposalFunding,
  executeAssignCircleToMemberProposal,
  executeRemoveCircleFromMemberProposal,
  executeCreateCircleProposal,
  deleteCommon
} from '../business';

export const onProposalApproved = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const { type, objectId: proposalId } = eventSnap.data() as IEvent;

    if (!proposalId) return

    if (type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      await addCommonMemberByProposalId(proposalId);
    }

    if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED) {
      await deleteCommon(proposalId);
    }

    if (type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      await beginProposalFunding(proposalId)
    }

    if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeCreateCircleProposal(proposalId)
    }

    if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeAssignCircleToMemberProposal(proposalId)
    }

    if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeRemoveCircleFromMemberProposal(proposalId)
    }
  });
