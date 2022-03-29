import { GovernanceDraft } from "../../shared/schemas/governance/governanceDraft"

enum LOCAL_ATTRIBUTES {
    FOLLOWER = 'FOLLOWER',
    STANDARD_MEMBER = 'STANDARD_MEMBER',
    COMMON_LEADER = 'COMMON_LEADER'
}

// example for a valid request
export const common50QuorumTemplate: GovernanceDraft = {
    proposals: {
        MEMBER_ADMITTANCE: {
            global: {
                quorum: [
                    { circle: LOCAL_ATTRIBUTES.FOLLOWER, weight: 0 },
                    { circle: LOCAL_ATTRIBUTES.STANDARD_MEMBER, weight: 0 },
                    { circle: LOCAL_ATTRIBUTES.COMMON_LEADER, weight: 0 },
                ],
                forMin: 50,
                againstMax: 0,
                duration: 24
            },
            limitations: {}
        },
    },
    actions: { CREATE_PROPOSAL: true },
    circles: [
        {
            name: LOCAL_ATTRIBUTES.FOLLOWER,
            reputation: {},
            allowedActions: {
                CREATE_PROPOSAL: true
            },
            allowedProposals: {
                MEMBER_ADMITTANCE: true
            }
        }
    ],
    unstructuredRules: [
        {
            title: "No Racism", definition: "No racism allowed",
        },
        {
            title: "No profanity", definition: "Bad words are no good",
        }
    ],
    consequences: {},
    tokenPool: 0
}