import { commonsDb } from "../commons/db";
import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
import { DSGTemplate } from '../util/templates/DSGTemplate'
import { governanceDb } from "../governance/db";
import { governanceService } from "../governance/services";
import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from '../util/helpers/setCircleByBinaryIndex'
import { generateCirclesBinaryNumber } from "../util/helpers/circlesBinary";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { InferType, number, object } from "yup";

const migration = async () => {
    const common = await commonsDb.get('e94b8604-88ca-4c3f-a8d6-add86e723683', true)

    const oldGov = await governanceDb.get({ commonId: common.id }, true)

    const unstructuredRules = Object.entries(oldGov.unstructuredRules).map(
        ([_id, { title, definition }]) => {
            return { title, definition }
        }
    )

    const newGov = await validatedAnCreateGovernance(common.id, DSGTemplate, unstructuredRules)

    const obj = object({
        nestedObj: object({
            arg: object({
                wow: number().required()
            }).required()
        }).noUnknown(true).optional()
    }).required()

    type ObjType = InferType<typeof obj>

    const myObj: ObjType = {}

    console.log(myObj)



    const circlesIds = newGov.circles.map((c) => c.id)

    const circleBinNumber = generateCirclesBinaryNumber([0, 1, 2, 3])

    const { allowedActions, allowedProposals, newCircleBinary } = setCircleByBinaryIndex({
        govCircles: newGov.circles,
        commonMemberCircles: circleBinNumber,
        index: 4,
        action: SET_CIRCLES_BINARY_ACTION.ASSIGN
    })

    await governanceService.create(newGov)


    await Promise.all(
        (await CommonMembersSubcollectionDb.getMany({ commonId: common.id }, true)).map(async member => {
            return await CommonMembersSubcollectionDb.update({
                userId: member.userId,
                commonId: common.id,
                update: { circles: newCircleBinary, circlesIds, allowedActions, allowedProposals }
            })
        })
    )


}

migration()