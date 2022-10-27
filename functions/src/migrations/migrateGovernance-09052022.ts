// import { commonsDb } from "../commons/db";
// import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
// import { getDSGTemplate } from '../util/templates/DSGTemplate'
// import { governanceDb } from "../governance/db";
// import { governanceService } from "../governance/services";
// import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from '../util/helpers/setCircleByBinaryIndex'
// import { generateCirclesBinaryNumber } from "../util/helpers/circlesBinary";
// import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
// import { db } from "../settings";
// import { COLLECTIONS } from "../shared/enums/COLLECTIONS";


// // eslint-disable-next-line @typescript-eslint/no-unused-vars
// const migration = async (commonId: string) => {
//     const common = await commonsDb.get(commonId, true)

//     const oldGov = await governanceDb.get({ commonId: common.id }, true)

//     const unstructuredRules = Object.entries(oldGov.unstructuredRules).map(
//         ([_id, { title, definition }]) => {
//             return { title, definition }
//         }
//     )

//     const newGov = await validatedAnCreateGovernance(common.id, getDSGTemplate(), unstructuredRules)

//     const circleBinNumber = generateCirclesBinaryNumber([0, 1, 2, 3])

//     const { allowedActions, allowedProposals, newCircles } = setCircleByBinaryIndex({
//         govCircles: newGov.circles,
//         commonMemberCircles: circleBinNumber,
//         index: 4,
//         action: SET_CIRCLES_BINARY_ACTION.ASSIGN
//     })

//     await governanceService.create(newGov)


//     await Promise.all(
//         (await CommonMembersSubcollectionDb.getMany({ commonId: common.id }, true)).map(async member => {
//             return await CommonMembersSubcollectionDb.update({
//                 userId: member.userId,
//                 commonId: common.id,
//                 update: { circles: newCircles, allowedActions, allowedProposals }
//             })
//         })
//     )

//     await db.collection(COLLECTIONS.Governance).doc(oldGov.id).delete()

// }

// console.log(migration)