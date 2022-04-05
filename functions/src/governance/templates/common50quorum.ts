// import { v4 } from "uuid"
// import { GovernanceDraft } from "../../shared/schemas/governance/governanceDraft"

// enum LOCAL_ATTRIBUTES {
//     FOLLOWER = 'FOLLOWER',
//     STANDARD_MEMBER = 'STANDARD_MEMBER',
//     COMMON_LEADER = 'COMMON_LEADER'
// }

// const circleIds = {
//     [LOCAL_ATTRIBUTES.FOLLOWER]: v4(),
//     [LOCAL_ATTRIBUTES.STANDARD_MEMBER]: v4(),
//     [LOCAL_ATTRIBUTES.COMMON_LEADER]: v4(),
// }

// // example for a valid request
// export const common50QuorumTemplate: GovernanceDraft = {
//     proposals: {
//         MEMBER_ADMITTANCE: {
//             global: {
//                 quorum: [
//                     { circleId: circleIds[LOCAL_ATTRIBUTES.FOLLOWER], amount: 0 },
//                     { circleId: circleIds[LOCAL_ATTRIBUTES.STANDARD_MEMBER], amount: 0 },
//                     { circleId: circleIds[LOCAL_ATTRIBUTES.COMMON_LEADER], amount: 0 },
//                 ],
//                 forMin: 50,
//                 againstMax: 0,
//                 duration: 24
//             },
//             limitations: {}
//         },
//     },
//     actions: { CREATE_PROPOSAL: { cost: 50 } },
//     circles: [
//         {
//             id: circleIds[LOCAL_ATTRIBUTES.FOLLOWER],
//             name: LOCAL_ATTRIBUTES.FOLLOWER,
//             reputation: {},
//             allowedActions: {},
//             allowedProposals: {}
//         },
//         {
//             id: circleIds[LOCAL_ATTRIBUTES.STANDARD_MEMBER],
//             name: LOCAL_ATTRIBUTES.STANDARD_MEMBER,
//             reputation: {},
//             allowedActions: {
//                 CREATE_PROPOSAL: true
//             },
//             allowedProposals: {
//                 MEMBER_ADMITTANCE: true
//             }
//         },
//         {
//             id: circleIds[LOCAL_ATTRIBUTES.COMMON_LEADER],
//             name: LOCAL_ATTRIBUTES.COMMON_LEADER,
//             reputation: {},
//             allowedActions: {
//                 CREATE_PROPOSAL: true
//             },
//             allowedProposals: {
//                 MEMBER_ADMITTANCE: true
//             }
//         }
//     ],
//     unstructuredRules: [
//         {
//             title: "No Racism", definition: "No racism allowed",
//         },
//         {
//             title: "No profanity", definition: "Bad words are no good",
//         }
//     ],
//     consequences: {},
//     tokenPool: 0,
//     commonId: ''
// }
