import { isCommonMember } from "../../../common/business";
import { commonDb } from "../../../common/database";
import { PROPOSAL_FINAL_STATES } from "../../../shared/constants/PROPOSAL_FINAL_STATES";
import { STATUS_CODES } from "../../../shared/enums/STATUS_CODES";
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES";
import { createEvent } from "../../../util/db/eventDbService";
import { CommonError } from "../../../util/errors";
import { validate } from "../../../util/validate";
import { proposalDb, voteDb } from "../../database";
import { finalizeProposal } from "../finalizeProposal";
import { isExpired } from "../isExpired";
import { hasVoted } from "./hasVoted";
import { processVote } from "./processVotes";
import { VoteOutcome } from "../../../shared/types/VoteOutcome";
import { IVote } from "../../../shared/interfaces/IVote";
import { CreateVotePayload } from "../../../shared/types/CreateVotePayload";
import { createVoteValidationScheme } from "../../../shared/schemas/createVoteValidationScheme";

/**
 * Cast a vote for proposal. Please note that where is no authentication check
 * being done here, so please be sure that the id of the user you
 * pass is from *authenticated* user
 *
 * @param payload - The payload from witch the vote will be created
 *
 * @throws { CommonError } - If the user is not part of the common, for witch the proposal was created
 * @throws { CommonError } - If the user has already casted a vote for this proposal
 * @throws { CommonError } - If the proposal is expired
 *
 * @returns - The created vote entity as is in the *Votes* collection
 */
export const createVote = async (
  payload: CreateVotePayload
): Promise<IVote> => {
  // Validate the data
  await validate(payload, createVoteValidationScheme);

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

  // Check if the user has voted
  if (await hasVoted(proposal, payload.voterId)) {
    throw new CommonError(
      "Only one vote from one user is allowed on one proposal",
      {
        userMessage: "You can only cast one vote per proposal",
        statusCode: STATUS_CODES.UnprocessableEntity,

        common,
        payload,
        proposal,
      }
    );
  }

  // Check if the proposal is expired
  if (await isExpired(proposal)) {
    // If the proposal is not in final state finalize it
    if (!PROPOSAL_FINAL_STATES.includes(proposal.state)) {
      await finalizeProposal(proposal);
    }

    throw new CommonError("Vote was tried to be cast on expired proposal", {
      userMessage: "Cannot vote on expired proposals!",
      statusCode: STATUS_CODES.UnprocessableEntity,

      proposal,
    });
  }

  // Save the vote in the votes collection
  const vote = await voteDb.addVote({
    commonId: common.id,
    proposalId: proposal.id,
    voterId: payload.voterId,
    outcome: payload.outcome as VoteOutcome,
  });

  // Process the vote
  await processVote(vote, "");

  // Emit the vote created event
  await createEvent({
    type: EVENT_TYPES.VOTE_CREATED,
    objectId: vote.id,
    userId: vote.voterId,
  });

  // Return the created vote document
  return vote;
};
