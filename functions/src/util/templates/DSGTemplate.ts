import { GovernanceTemplate } from "../../shared/schemas/governance/governanceTemplate/governanceTemplate";
import { Proposals } from "../../shared/schemas/governance/governanceTemplate/proposals";

export const getDSGTemplate = (): GovernanceTemplate => {
  return {
    "circles": [
      {
        "name": "Supporters",
        "reputation": {},
        "allowedActions": {
          "CONTRIBUTE": true,
          "RECEIVE_FUNDS": true,
          "CREATE_MESSAGE": true,
          "CREATE_PROPOSAL": true,
          "REPORT_PROPOSAL": true,
          "REPORT_MESSAGE": true,
          "REPORT_DISCUSSION": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1]
        },
        "hierarchy": {
          tier: 10,
          exclusions: []
        }
      },
      {
        "name": "Team",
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
            "quorum": 20,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 20,
            "maxReject": 80,
            "votingDuration": 48,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 25,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 25,
            "maxReject": 75,
            "votingDuration": 48,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": {
          tier: 20,
          exclusions: []
        }
      },
      {
        "name": "Leaders",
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
          "CREATE_SUBCOMMON": true
        },
        "allowedProposals": {
          "ASSIGN_CIRCLE": [1, 2],
          "REMOVE_CIRCLE": [1, 2],
          "SURVEY": true,
          "FUNDS_ALLOCATION": true
        },
        "assignProposalDefinition": {
          "global": {
            "quorum": 33,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 50,
            "maxReject": 50,
            "votingDuration": 48,
            "discussionDuration": 0
          },
          "local": {},
          "limitations": {}
        },
        "removeProposalDefinition": {
          "global": {
            "quorum": 33,
            "weights": [{ "circles": [2], "value": 100 }],
            "minApprove": 50,
            "maxReject": 50,
            "votingDuration": 48,
            "discussionDuration": 24
          },
          "local": {},
          "limitations": {}
        },
        "hierarchy": {
          tier: 30,
          exclusions: []
        }
      },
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
      "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true,
      "UPDATE_COMMON": true,

    },
    "proposals": {
      "MEMBER_ADMITTANCE": {
        "global": {
          "quorum": 0,
          "weights": [{ "circles": [2], "value": 100 }],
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
          "minFeeOneTime": null,
          "minFeeMonthly": null,
          "paymentMustGoThrough": false
        }
      },
      "FUNDS_ALLOCATION": {
        "global": {
          "quorum": 25,
          "weights": [{ "circles": [2], "value": 100 }],
          "minApprove": 50,
          "maxReject": 50,
          "votingDuration": 48,
          "discussionDuration": 0
        },
        "local": {},
        "limitations": {}
      },
      "SURVEY": {
        "global": {
          "quorum": 25,
          "weights": [{ "circles": [2, 1], "value": 100 }],
          "minApprove": 50,
          "maxReject": 50,
          "votingDuration": 72,
          "discussionDuration": 0
        },
        "local": {},
        "limitations": {}
      },
      "DELETE_COMMON": {
        "global": {
          "weights": [{ "circles": [2], "value": 100 }],
          "quorum": 60,
          "minApprove": 50,
          "maxReject": 20,
          "votingDuration": 72,
          "discussionDuration": 0
        },
        "local": {},
        "limitations": {}
      }
    } as Partial<Proposals>
  } as unknown as GovernanceTemplate;
}