import { commonsDb } from "../commons/db";
import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
// import { DSGTemplate } from '../util/templates/DSGTemplate'
import { governanceDb } from "../governance/db";
// import { governanceService } from "../governance/services";
// import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from '../util/helpers/setCircleByBinaryIndex'
// import { generateCirclesBinaryNumber } from "../util/helpers/circlesBinary";
// import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
// import { db } from "../settings";
// import { COLLECTIONS } from "../shared/enums/COLLECTIONS";
import { GovernanceTemplate } from "../shared/schemas/governance/governanceTemplate/governanceTemplate";

const gov = {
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
            }
        },
        {
            "name": "Voters",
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
            }
        },
        {
            "name": "Team",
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
                "RECEIVE_REPORT_PROPOSAL_NOTIFICATION": true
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
            }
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
            "limitations": {}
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
        }
    }
} as GovernanceTemplate


const migration = async () => {
    const common = await commonsDb.get('7ae49aa5-940b-4367-9b4d-a40534102ef2', true)

    const oldGov = await governanceDb.get({ commonId: common.id }, true)

    const unstructuredRules = Object.entries(oldGov.unstructuredRules).map(
        ([_id, { title, definition }]) => {
            return { title, definition }
        }
    )

    const newGov = await validatedAnCreateGovernance(common.id, gov, unstructuredRules)

    console.log(newGov)

    // const circlesIds = newGov.circles.map((c) => c.id)

    // const circleBinNumber = generateCirclesBinaryNumber([0, 1, 2, 3])

    // const { allowedActions, allowedProposals, newCircleBinary } = setCircleByBinaryIndex({
    //     govCircles: newGov.circles,
    //     commonMemberCircles: circleBinNumber,
    //     index: 4,
    //     action: SET_CIRCLES_BINARY_ACTION.ASSIGN
    // })

    // await governanceService.create(newGov)


    // await Promise.all(
    //     (await CommonMembersSubcollectionDb.getMany({ commonId: common.id }, true)).map(async member => {
    //         return await CommonMembersSubcollectionDb.update({
    //             userId: member.userId,
    //             commonId: common.id,
    //             update: { circles: newCircleBinary, circlesIds, allowedActions, allowedProposals }
    //         })
    //     })
    // )

    // await db.collection(COLLECTIONS.Governance).doc(oldGov.id).delete()

}

migration()