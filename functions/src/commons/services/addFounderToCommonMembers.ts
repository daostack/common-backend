import { addCommonMember } from "../business"
import { Common } from "../../shared/interfaces/commons/Common"
import { commonsDb } from "../db"
import { COMMON_STATE } from "../../shared/enums/COMMON_STATE"
import { CircleIndex } from "../../shared/interfaces/governance/Circles"


interface Payload { common: Common, circles: CircleIndex[], userId: string }

// add the founder to common member array with the circles and set common state as active
export const addFounderToCommonMembers = async ({ common, circles, userId }: Payload) => {

    await addCommonMember(common, userId, circles, {})

    await commonsDb.update({ state: COMMON_STATE.ACTIVE }, common.id)
}
