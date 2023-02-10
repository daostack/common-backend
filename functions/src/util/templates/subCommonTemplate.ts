import { GovernanceTemplate } from "../../shared/schemas/governance/governanceTemplate/governanceTemplate";

export const getSubCommonTemplate = () => {
  return {
    "circles": [
      {
        "name": "Leader",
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
          "LEAVE_CIRCLE": true,
          "CREATE_PROJECT": true
        },
        "allowedProposals": {
          "SURVEY": true,
          "FUNDS_ALLOCATION": true,
          "DELETE_COMMON": true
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
      "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true,
      "UPDATE_COMMON": true,
      "LEAVE_CIRCLE": true,
      "CREATE_PROJECT": true
    },
    "proposals": {
      "FUNDS_ALLOCATION": {
        "global": {
          "quorum": 10,
          "weights": [{ "circles": [0], "value": 100 }],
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
          "weights": [{ "circles": [0], "value": 100 }],
          "minApprove": 40,
          "maxReject": 60,
          "votingDuration": 48,
          "discussionDuration": 48
        },
        "local": {},
        "limitations": {}
      },
      "DELETE_COMMON": {
        "global": {
          "weights": [{ "circles": [0], "value": 100 }],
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
  } as GovernanceTemplate
}