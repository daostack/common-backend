import { Timestamp } from "firebase-admin/firestore";
import {
  PROPOSALS,
  PROPOSAL_STATE,
  ProposalOutcomeUnit,
  VOTE_OUTCOME,
} from "../../../enums";
import { BaseEntity } from "../../BaseEntity";
import { Moderation } from "../../Moderation";
import { CirclesMap } from "../Circles";
import { SoftDeleteEntity } from "../../SoftDeleteEntity";

export type VoteTracker = Record<
  number,
  {
    [VOTE_OUTCOME.APPROVED]: number;
    [VOTE_OUTCOME.ABSTAINED]: number;
    [VOTE_OUTCOME.REJECTED]: number;
  }
>;

export type CalculatedVotes = {
  circles: VoteTracker;

  weightedApproved: number;

  weightedAbstained: number;

  weightedRejected: number;

  total: number;

  [VOTE_OUTCOME.ABSTAINED]: number;

  [VOTE_OUTCOME.REJECTED]: number;

  [VOTE_OUTCOME.APPROVED]: number;

  totalMembersWithVotingRight: number;

  notVoted: number;
};

export interface GlobalDefinition {
  votingDuration: number; // time in hours
  discussionDuration: number; // time in hours
  quorum: number; // required percentage of common member votes with voting rights (any vote)
  weights: Weight[]; // sum of values is 100%, ordered array by value (descending)
  minApprove: number;
  maxReject: number;
  minApproveUnit: ProposalOutcomeUnit;
  maxRejectUnit: ProposalOutcomeUnit;
}

export interface Weight {
  circles: CirclesMap;
  value: number;
}

export enum ProposalResolutionType {
  IMMEDIATE = "IMMEDIATE",
  WAIT_FOR_EXPIRATION = "WAIT_FOR_EXPIRATION",
}

export interface BaseProposal extends BaseEntity, SoftDeleteEntity {
  global: GlobalDefinition;

  local: Record<string, unknown>;

  limitations: Record<string, unknown>;

  votes: CalculatedVotes;

  data: Record<string, unknown> & {
    votingExpiresOn: Timestamp | null;
    discussionExpiresOn: Timestamp | null;
  };

  state: PROPOSAL_STATE;

  approvalDate: Timestamp | null;

  discussionId: string;

  type: PROPOSALS;

  resolutionType: ProposalResolutionType;

  moderation: Moderation;
}
