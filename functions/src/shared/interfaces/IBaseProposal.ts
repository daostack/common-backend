import { IBaseEntity } from './IBaseEntity';
import { IProposalVote } from './IProposalVote';
import { IModeration } from './IModeration';
import { ILegalDocInfo } from './payments/ILegalDocInfo';
import { ProposalType } from '../types/ProposalType';

/**
 * The base proposal fields, that will be available
 * to all proposal regardless of their type
 */
export interface IBaseProposal extends IBaseEntity {
    /**
     * The id of the user, who created the proposal
     */
    proposerId: string;
  
    /**
     * The common for witch the
     * proposal was created
     */
    commonId: string;
  
    /**
     * The type of the proposal: fundingRequest or join
     */
    type: ProposalType;
  
    /**
     * Collection with some of the vote information
     * for this proposal
     */
    votes: IProposalVote[];
  
    /**
     * The current state of the proposal.
     *
     * Countdown - the proposal has not been finalized yet. The voting is ongoing
     * Passed - The voting is ended. The proposal is accepted
     * Failed - The voting is ended. The proposal is rejected
     *
     * If the proposal is of funding type it may have one additional proposal state:
     *
     * PassedInsufficientBalance - The voting has ended and the proposal has been approved,
     *    however there were not enough funds in the common balance at the time of the approval
     *    to fund this proposal
     */
    state: string;
  
    /**
     * The countdown period in seconds relative to the creation date
     */
    countdownPeriod: number;
  
    /**
     * This is the period at the end of the voting in which if
     * vote flip occurs the countdown period will be extended
     */
    quietEndingPeriod: number;
  
    /**
     * The number of votes for the proposal
     */
    votesFor: number;
  
    /**
     * The number of votes against the proposal
     */
    votesAgainst: number;
  
    /**
     * Moderation object which holds reasons for reporting/hiding the message
     */
    moderation?: IModeration;

    /**
     * If the proposal has some linked legal docs
     */
    hasLegalDocs: boolean;

    /**
     * List of data about uploaded legal documents (which are linked to the proposal)
     */
     legalDocsInfo?: ILegalDocInfo[];
}
