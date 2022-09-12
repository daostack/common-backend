import { Circle, CircleIndex } from "../../shared/interfaces/governance/Circles";
import { circleIndexGuard } from "../circleIndexGuard";
import { CommonError } from "../errors";

function findGovCircleWithIndex(govCircles: Circle[], circleId: string, throws: true): { circle: Circle, circleIndex: CircleIndex } | never
function findGovCircleWithIndex(govCircles: Circle[], circleId: string, throws: boolean): { circle: Circle | undefined, circleIndex: CircleIndex | undefined } {
    let circleIndex: CircleIndex | undefined;

    const circle = govCircles.find(({ id }, index) => {
        if (id === circleId) {
            circleIndex = circleIndexGuard(index)
            return true
        }
    })

    if (throws) {
        if (!circle ||
            typeof circleIndex === 'undefined' ||
            !isNaN(circleIndex)) throw new CommonError("(findGovCircleWithIndex) Circle not found", { govCircles, circleId })
        else return { circle, circleIndex }
    }
    return { circle, circleIndex }
}

export { findGovCircleWithIndex }