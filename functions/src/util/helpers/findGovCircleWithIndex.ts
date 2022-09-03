import { Circle, circleIndex as circleIndexType } from "../../shared/interfaces/governance/Circles";
import { circleIndexGuard } from "../circleIndexGuard";
import { CommonError } from "../errors";

function findGovCircleWithIndex(govCircles: Circle[], circleId: string, throws: true): { circle: Circle, circleIndex: circleIndexType } | never
function findGovCircleWithIndex(govCircles: Circle[], circleId: string, throws: boolean): { circle: Circle | undefined, circleIndex: circleIndexType | undefined } {
    let circleIndex: circleIndexType | undefined;

    const circle = govCircles.find(({ id }, index) => {
        if (id === circleId) {
            circleIndex = circleIndexGuard(index)
            return true
        }
    })

    if (throws) {
        if (!circle || !circleIndex) throw new CommonError("(findGovCircleWithIndex) Circle not found", { govCircles, circleId })
        else return { circle, circleIndex }
    }
    return { circle, circleIndex }
}

export { findGovCircleWithIndex }