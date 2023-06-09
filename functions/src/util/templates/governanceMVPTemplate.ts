import { ProposalOutcomeUnit } from "../../shared/enums"
import { GovernanceTemplate } from "../../shared/schemas"

export const getGovernanceMVPTemplate = (): GovernanceTemplate => {
  return {
    circles: [
      {
        name: "Supporters",
        allowedActions: {
          CONTRIBUTE: true,
          RECEIVE_FUNDS: true,
          CREATE_VOTE: true,
          CREATE_MESSAGE: true,
          CREATE_DISCUSSION: true,
          CREATE_PROPOSAL: true,
          REPORT_PROPOSAL: true,
          REPORT_MESSAGE: true,
          REPORT_DISCUSSION: true,
          LEAVE_CIRCLE: true
        },
        allowedProposals: {
          ASSIGN_CIRCLE: [1]
        },
        hierarchy: {
          tier: 0,
          exclusions: [],
        },
      },
      {
        name: "Team",
        allowedActions: {
          CONTRIBUTE: true,
          RECEIVE_FUNDS: true,
          CREATE_PROPOSAL: true,
          CREATE_VOTE: true,
          CREATE_MESSAGE: true,
          CREATE_DISCUSSION: true,
          REPORT_PROPOSAL: true,
          REPORT_MESSAGE: true,
          REPORT_DISCUSSION: true,
          DELETE_MESSAGE: true,
          DELETE_DISCUSSION: true,
          HIDE_OR_UNHIDE_MESSAGE: true,
          HIDE_OR_UNHIDE_DISCUSSION: true,
          HIDE_OR_UNHIDE_PROPOSAL: true,
          RECEIVE_REPORT_MESSAGE_NOTIFICATION: true,
          RECEIVE_REPORT_DISCUSSION_NOTIFICATION: true,
          RECEIVE_REPORT_PROPOSAL_NOTIFICATION: true,
          LEAVE_CIRCLE: true
        },
        allowedProposals: {
          ASSIGN_CIRCLE: [1, 2],
          REMOVE_CIRCLE: [1, 2],
          FUNDS_ALLOCATION: true
        },
        assignProposalDefinition: {
          global: {
            quorum: 25,
            weights: [{ circles: [2], value: 100 }],
            minApprove: 50,
            minApproveUnit: ProposalOutcomeUnit.PERCENT,
            maxReject: 20,
            maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            votingDuration: 12,
            discussionDuration: 0,
          },
          local: {},
          limitations: {}
        },
        removeProposalDefinition: {
          global: {
            quorum: 25,
            weights: [{ circles: [2], value: 100 }],
            minApprove: 50,
            minApproveUnit: ProposalOutcomeUnit.PERCENT,
            maxReject: 20,
            maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            votingDuration: 48,
            discussionDuration: 48,
          },
          local: {},
          limitations: {}
        },
        hierarchy: {
          tier: 10,
          exclusions: [],
        },
      },
      {
        name: "Leaders",
        allowedActions: {
          CONTRIBUTE: true,
          RECEIVE_FUNDS: true,
          CREATE_PROPOSAL: true,
          CREATE_VOTE: true,
          CREATE_MESSAGE: true,
          CREATE_DISCUSSION: true,
          REPORT_PROPOSAL: true,
          REPORT_MESSAGE: true,
          REPORT_DISCUSSION: true,
          DELETE_MESSAGE: true,
          DELETE_DISCUSSION: true,
          HIDE_OR_UNHIDE_MESSAGE: true,
          HIDE_OR_UNHIDE_DISCUSSION: true,
          HIDE_OR_UNHIDE_PROPOSAL: true,
          RECEIVE_REPORT_MESSAGE_NOTIFICATION: true,
          RECEIVE_REPORT_DISCUSSION_NOTIFICATION: true,
          RECEIVE_REPORT_PROPOSAL_NOTIFICATION: true,
          UPDATE_COMMON: true,
          CREATE_SUBCOMMON: true,
          LEAVE_CIRCLE: true,
          CREATE_PROJECT: true,
          PIN_OR_UNPIN_FEED_ITEMS: true,
          INVITE_TO_CIRCLE: true
        },
        allowedProposals: {
          ASSIGN_CIRCLE: [1, 2],
          REMOVE_CIRCLE: [1, 2],
          SURVEY: true,
          FUNDS_ALLOCATION: true,
          DELETE_COMMON: true
        },
        assignProposalDefinition: {
          global: {
            quorum: 25,
            weights: [{ circles: [2], value: 100 }],
            minApprove: 50,
            minApproveUnit: ProposalOutcomeUnit.PERCENT,
            maxReject: 20,
            maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            votingDuration: 12,
            discussionDuration: 0
          },
          local: {},
          limitations: {}
        },
        removeProposalDefinition: {
          global: {
            quorum: 25,
            weights: [{ circles: [2], value: 100 }],
            minApprove: 50,
            minApproveUnit: ProposalOutcomeUnit.PERCENT,
            maxReject: 20,
            maxRejectUnit: ProposalOutcomeUnit.PERCENT,
            votingDuration: 48,
            discussionDuration: 48,
          },
          local: {},
          limitations: {}
        },
        hierarchy: {
          tier: 20,
          exclusions: [],
        },
      },
    ],
    actions: {
      CONTRIBUTE: true,
      RECEIVE_FUNDS: true,
      CREATE_PROPOSAL: true,
      CREATE_MESSAGE: true,
      CREATE_DISCUSSION: true,
      CREATE_VOTE: true,
      REPORT_PROPOSAL: true,
      REPORT_MESSAGE: true,
      REPORT_DISCUSSION: true,
      DELETE_MESSAGE: true,
      DELETE_DISCUSSION: true,
      HIDE_OR_UNHIDE_MESSAGE: true,
      HIDE_OR_UNHIDE_DISCUSSION: true,
      HIDE_OR_UNHIDE_PROPOSAL: true,
      RECEIVE_REPORT_MESSAGE_NOTIFICATION: true,
      RECEIVE_REPORT_DISCUSSION_NOTIFICATION: true,
      RECEIVE_REPORT_PROPOSAL_NOTIFICATION: true,
      UPDATE_COMMON: true,
      CREATE_PROJECT: true,
      INVITE_TO_CIRCLE: true,
      CREATE_SUBCOMMON: true,
      LEAVE_CIRCLE: true,
      PIN_OR_UNPIN_FEED_ITEMS: true,
    },
    proposals: {
      MEMBER_ADMITTANCE: {
        global: {
          quorum: 0,
          weights: [{ circles: [2, 1], value: 100 }],
          minApprove: 0,
          minApproveUnit: ProposalOutcomeUnit.PERCENT,
          maxReject: 20,
          maxRejectUnit: ProposalOutcomeUnit.PERCENT,
          votingDuration: 0,
          discussionDuration: 0
        },
        local: {
          defaultCircle: 0,
          optimisticAdmittance: false
        },
        limitations: {
          minFeeOneTime: null,
          minFeeMonthly: null,
          paymentMustGoThrough: false
        }
      },
      FUNDS_ALLOCATION: {
        global: {
          quorum: 10,
          weights: [{ circles: [2, 1, 0], value: 100 }],
          minApprove: 50,
          minApproveUnit: ProposalOutcomeUnit.PERCENT,
          maxReject: 33,
          maxRejectUnit: ProposalOutcomeUnit.PERCENT,
          votingDuration: 36,
          discussionDuration: 0
        },
        local: {},
        limitations: {}
      },
      SURVEY: {
        global: {
          quorum: 25,
          weights: [{ circles: [2, 1, 0], value: 100 }],
          minApprove: 40,
          minApproveUnit: ProposalOutcomeUnit.PERCENT,
          maxReject: 60,
          maxRejectUnit: ProposalOutcomeUnit.PERCENT,
          votingDuration: 48,
          discussionDuration: 0
        },
        local: {},
        limitations: {}
      },
      DELETE_COMMON: {
        global: {
          weights: [{ circles: [2], value: 100 }],
          quorum: 60,
          minApprove: 50,
          minApproveUnit: ProposalOutcomeUnit.PERCENT,
          maxReject: 20,
          maxRejectUnit: ProposalOutcomeUnit.PERCENT,
          votingDuration: 48,
          discussionDuration: 0
        },
        local: {},
        limitations: {}
      }
    }
  }
}
