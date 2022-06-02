// import { v4 } from "uuid"
// import { InferType } from "yup";
// import { governanceSchema } from "../../shared/schemas/governance/governanceDraft"

// type GovernanceDraft = InferType<typeof governanceSchema>;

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

// export const common50QuorumTemplate: GovernanceDraft = {
//     proposals: {
//         MEMBER_ADMITTANCE: {
//             global: {
//                 duration: 24,
//                 quorum: 15,
//                 weights: [
//                     { circles: [], value: 10 },
//                     { circles: [], value: 30 },
//                     { circles: [], value: 60 },
//                 ],
//                 minApprove: 50,
//                 maxReject: 20,
//             },
//             limitations: {},
//             local: {
//                 defaultCircle: circleIds[LOCAL_ATTRIBUTES.FOLLOWER],
//                 optimisticAdmittance: true
//             }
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
