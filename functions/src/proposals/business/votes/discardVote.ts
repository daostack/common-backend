import { isCommonMember } from "../../../common/business";
import { commonDb } from "../../../common/database";
import { PROPOSAL_FINAL_STATES } from "../../../shared/constants/PROPOSAL_FINAL_STATES";
import { STATUS_CODES } from "../../../shared/enums/STATUS_CODES";
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES";
import { createEvent } from "../../../util/db/eventDbService";
import { CommonError } from "../../../util/errors";
import { validate } from "../../../util/validate";
import { proposalDb } from "../../database";
import { finalizeProposal } from "../finalizeProposal";
import { isExpired } from "../isExpired";
import { processVote } from "./processVotes";
import { db } from "../../../settings";
import { IVote } from "../../../shared/interfaces/IVote";
import { DiscardVotePayload } from "../../../shared/types/DiscardVotePayload";
import { discardVoteValidationScheme } from "../../../shared/schemas/discardVoteValidationScheme";

/**
 * Discard a vote for proposal. Please note that where is no authentication check
 * being done here, so please be sure that the id of the user you
 * pass is from *authenticated* user
 *
 * @param payload - The payload to determine which vote to delete
 *
 * @throws { CommonError } - If the user is not part of the common, for which the proposal was created
 * @throws { CommonError } - If the user has already casted a vote for this proposal
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - The created vote entity as is in the *Votes* collection
 */
export const discardVote = async (
  payload: DiscardVotePayload
): Promise<IVote> => {
  // Validate the data
  await validate(payload, discardVoteValidationScheme);

  // Get the required data
  const proposal = await proposalDb.getProposal(payload.proposalId);
  const common = await commonDb.get(proposal.commonId);

  // Check if the user is in that common
  if (!isCommonMember(common, payload.voterId)) {
    throw new CommonError(
      "Cannot vote for proposals in commons that you are not member of",
      {
        statusCode: STATUS_CODES.Forbidden,
        payload,
        common,
      }
    );
  }

  // Check if the proposal is expired
  if (await isExpired(proposal)) {
    // If the proposal is not in final state finalize it
    if (!PROPOSAL_FINAL_STATES.includes(proposal.state)) {
      await finalizeProposal(proposal);
    }
    throw new CommonError(
      "Vote was tried to be discarded on expired proposal",
      {
        userMessage: "Cannot discard vote on expired proposals!",
        statusCode: STATUS_CODES.UnprocessableEntity,
        proposal,
      }
    );
  }

  // Fetch my current vote (from main votes collection)
  const votes = await db
    .collection("votes")
    .where("proposalId", "==", proposal.id)
    .where("voterId", "==", payload.voterId)
    .get();

  const votesData = votes.docs.map((x) => x.data());

  if (votesData.length < 1) {
    throw new CommonError("You did not yet vote for this proposal", {
      userMessage: "You did not yet vote for this proposal",
      statusCode: STATUS_CODES.UnprocessableEntity,
      common,
      payload,
      proposal,
    });
  }

  const voteData = votesData[0];
  const vote: IVote = {
    id: voteData.id,
    voterId: voteData.voterId,
    proposalId: voteData.proposalId,
    commonId: voteData.commonId,
    outcome: voteData.outcome,
    createdAt: voteData.createdAt,
    updatedAt: voteData.updatedAt,
  };

  // delete vote from main votes collection
  await db.collection("votes").doc(vote.id).delete();

  // delete vote from proposal votes array, and process
  await processVote(vote, "delete");

  // Emit the vote created event
  await createEvent({
    type: EVENT_TYPES.VOTE_DELETED,
    objectId: vote.id,
    userId: vote.voterId,
  });

  // Return the created vote document
  return vote;
};
