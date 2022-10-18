import { GovernanceTemplate } from "../../shared/schemas/governance/governanceTemplate/governanceTemplate";

export const getDSGTemplate = (): GovernanceTemplate => {
  return {
    "circles": [
      {
        "name": "Supporters",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_VOTE": true,
          "CREATE_MESSAGE": true,
          "CREATE_DISCUSSION": true,
          "CREATE_PROPOSAL": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1]
        },
        "hierarchy": null
      },
      {
        "name": "Contributors",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_VOTE": true,
          "CREATE_MESSAGE": true,
          "CREATE_DISCUSSION": true,
          "CREATE_PROPOSAL": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1, 2],
          "REMOVE_CIRCLE": [1]
        },
        "assignProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 12,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 48,
            "discussionDuration": 24
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": null
      },
      {
        "name": "Seniors",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_PROPOSAL": true,
          "CREATE_VOTE": true,
          "CREATE_MESSAGE": true,
          "CREATE_DISCUSSION": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true,
          "DELETE_MESSAGE": true,
          "DELETE_DISCUSSION": true,
          "HIDE_OR_UNHIDE_MESSAGE": true,
          "HIDE_OR_UNHIDE_DISCUSSION": true,
          "HIDE_OR_UNHIDE_PROPOSAL": true,
          "RECEIVE_REPORT_MESSAGE_NOTIFICATION": true,
          "RECEIVE_REPORT_DISCUSSION_NOTIFICATION": true,
          "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1, 2, 3, 4],
          "REMOVE_CIRCLE": [1, 2],
          "FUNDS_ALLOCATION": true
        },
        "assignProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [3], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 12,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [3], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 48,
            "discussionDuration": 24
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": null
      },
      {
        "name": "Leader",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_PROPOSAL": true,
          "CREATE_VOTE": true,
          "CREATE_MESSAGE": true,
          "CREATE_DISCUSSION": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true,
          "DELETE_MESSAGE": true,
          "DELETE_DISCUSSION": true,
          "HIDE_OR_UNHIDE_MESSAGE": true,
          "HIDE_OR_UNHIDE_DISCUSSION": true,
          "HIDE_OR_UNHIDE_PROPOSAL": true,
          "RECEIVE_REPORT_MESSAGE_NOTIFICATION": true,
          "RECEIVE_REPORT_DISCUSSION_NOTIFICATION": true,
          "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true,
          "UPDATE_COMMON": true,
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1, 2, 3, 4],
          "REMOVE_CIRCLE": [1, 2, 3, 4],
          "SURVEY": true,
          "FUNDS_ALLOCATION": true
        },
        "assignProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [3], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 12,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [3], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 48,
            "discussionDuration": 24
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": null
      },
      {
        "name": "Board",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_PROPOSAL": true,
          "CREATE_VOTE": true,
          "CREATE_MESSAGE": true,
          "CREATE_DISCUSSION": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true,
          "DELETE_MESSAGE": true,
          "DELETE_DISCUSSION": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [4],
          "REMOVE_CIRCLE": [4]
        },
        "assignProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [4], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 12,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [4], "value": 100 }],
            "minApprove": 50,
            "maxReject": 20,
            "votingDuration": 48,
            "discussionDuration": 24
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": null
      }
    ],
    "actions": {
      "CONTRIBUTE": true,
      "RECEIVE_FUNDS": true,
      "CREATE_PROPOSAL": true,
      "CREATE_MESSAGE": true,
      "CREATE_DISCUSSION": true,
      "CREATE_VOTE": true,
      "REPORT_PROPOSAL": true,
      "REPORT_MESSAGE": true,
      "REPORT_DISCUSSION": true,
      "DELETE_MESSAGE": true,
      "DELETE_DISCUSSION": true,
      "HIDE_OR_UNHIDE_MESSAGE": true,
      "HIDE_OR_UNHIDE_DISCUSSION": true,
      "HIDE_OR_UNHIDE_PROPOSAL": true,
      "RECEIVE_REPORT_MESSAGE_NOTIFICATION": true,
      "RECEIVE_REPORT_DISCUSSION_NOTIFICATION": true,
      "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true
    },
    "proposals": {
      "MEMBER_ADMITTANCE": {
        "global": {
          "quorum": 0,
          "weights": [{ "circles": [3, 2, 1], "value": 100 }],
          "minApprove": 0,
          "maxReject": 20,
          "votingDuration": 0,
          "discussionDuration": 0
        },
        "local": {
          "defaultCircle": 0,
          "optimisticAdmittance": true
        },
        "limitations": {
          "minFeeOneTime": { amount: 1000, currency: 'ILS' },
          "minFeeMonthly": null,
          "paymentMustGoThrough": true
        }
      },
      "FUNDS_ALLOCATION": {
        "global": {
          "quorum": 10,
          "weights": [{ "circles": [3, 2, 1], "value": 100 }],
          "minApprove": 50,
          "maxReject": 33,
          "votingDuration": 36,
          "discussionDuration": 12
        },
        "local": {},
        "limitations": {}
      },
      "SURVEY": {
        "global": {
          "quorum": 25,
          "weights": [{ "circles": [3, 2, 1, 0], "value": 100 }],
          "minApprove": 40,
          "maxReject": 60,
          "votingDuration": 48,
          "discussionDuration": 0
        },
        "local": {},
        "limitations": {}
      },
      "DELETE_COMMON": {
        "global": {
          "weights": [{ "circles": [3], "value": 100 }],
          "quorum": 60,
          "minApprove": 50,
          "maxReject": 20,
          "votingDuration": 48,
          "discussionDuration": 0
        },
        "local": {},
        "limitations": {}
      }
    }
  } as GovernanceTemplate;
}
