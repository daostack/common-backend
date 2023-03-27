import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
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
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const onEvent = async (eventSnap: { data: () => IEvent } ) => {
  const { type, objectId: proposalId } = eventSnap.data();

  await runWithTransactionManager(async (proposalId, manager) => {
    if (!proposalId) return

    if (type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      await addCommonMemberByProposalId(proposalId, manager);
    }
  
    if (type === EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED) {
      await deleteCommon(proposalId, manager);
    }
  
    if (type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      await beginProposalFunding(proposalId, manager)
    }
  
    if (type === EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeCreateCircleProposal(proposalId, manager)
    }
  
    if (type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeAssignCircleToMemberProposal(proposalId, manager)
    }
  
    if (type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED) {
      await executeRemoveCircleFromMemberProposal(proposalId, manager)
    }
  }, proposalId)

  
}

export const onProposalApproved = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate((event) => onEvent(event as unknown as { data: () => IEvent } ));
