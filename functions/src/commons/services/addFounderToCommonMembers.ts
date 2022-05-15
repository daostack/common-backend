import { addCommonMember } from "../business"
import { Common } from "../../shared/interfaces/commons/Common"
import { commonsDb } from "../db"
import { COMMON_STATE } from "../../shared/enums/COMMON_STATE"


interface Payload { common: Common, circles: string[], userId: string }

// add the founder to common member array with the circles and set common state as active
export const addFounderToCommonMembers = async ({ common, circles, userId }: Payload) => {

    const formattedCircles = {}

    circles.forEach(circle => {
        formattedCircles[circle] = true
    })

    await addCommonMember(common, userId, formattedCircles, {})

    await commonsDb.update({ state: COMMON_STATE.ACTIVE }, common.id)
}
