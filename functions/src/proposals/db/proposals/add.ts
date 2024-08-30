import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";

import {
  Proposal,
  BaseEntity,
  SoftDeleteEntity,
} from "../../../shared/interfaces";

import { ProposalsCollection } from "./ProposalsCollection";
import { PROPOSAL_STATE, MODERATION_FLAGS } from "../../../shared/enums";
import { calculateTotalMembersWithVotingRights } from "../../business/proposals/calculateTotalMembersWithVotingRights";
import { discussionDb } from "../../../discussion/db";
import {
  getOperation,
  setOperation,
  TransactionManagerOperationConfig,
} from "../../../util";

export type OmittedConstantProposalKeys = Omit<
  Proposal,
  | keyof BaseEntity
  | keyof SoftDeleteEntity
  | "votes"
  | "state"
  | "approvalDate"
  | "moderation"
  | "messageCount"
  | "discussionId"
>;

export const addProposal = async (
  proposal: OmittedConstantProposalKeys & {
    id?: string;
    discussionId?: string;
  },
  dbConfig: TransactionManagerOperationConfig
) => {
  const providedId = proposal.id;
  const id = providedId ?? v4();
  const commonId = proposal.data.args.commonId;
  const membersWithVotingRight = await calculateTotalMembersWithVotingRights(
    proposal,
    commonId,
    undefined,
    dbConfig
  );
  const totalMembersWithVotingRight = membersWithVotingRight.length;
  const circleVisibility =
    proposal.data.args.circleVisibilityByCommon?.[commonId];
  if (!circleVisibility) {
    throw new Error("Circle visibility not defined");
  }

  if (providedId) {
    const existingProposal = await getOperation(
      dbConfig,
      ProposalsCollection.doc(providedId)
    );
    if (existingProposal.exists) {
      throw new Error("Proposal already exists");
    }
  }

  const discussion = await discussionDb.addDiscussion(
    {
      id: proposal.discussionId,
      title: proposal.data.args.title,
      message: proposal.data.args.description,
      ownerId: proposal.data.args.proposerId,
      commonId,
      files: proposal.data.args.files,
      images: proposal.data.args.images,
      circleVisibilityByCommon: {
        [commonId]: circleVisibility,
      },
      proposalId: id,
    },
    dbConfig
  );

  const proposalDoc = {
    ...proposal,
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    approvalDate: null,
    discussionId: discussion.id,
    isDeleted: false,
    votes: {
      circles: {},
      weightedApproved: 0,
      weightedAbstained: 0,
      weightedRejected: 0,
      total: 0,
      abstained: 0,
      approved: 0,
      rejected: 0,
      totalMembersWithVotingRight,
      notVoted: 0,
    },
    moderation: {
      flag: MODERATION_FLAGS.visible,
      reasons: [],
      moderatorNote: null,
      updatedAt: null,
      moderator: [],
      reporter: null,
    },
    state: proposal.global.discussionDuration
      ? PROPOSAL_STATE.DISCUSSION
      : PROPOSAL_STATE.VOTING,
  } as Proposal;

  await setOperation(dbConfig, ProposalsCollection.doc(id), proposalDoc);

  return proposalDoc;
};
