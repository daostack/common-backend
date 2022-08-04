import { Circle, circleIndex } from "../../shared/interfaces/governance/Circles";

export const findGovCircleWithIndex = (govCircles: Circle[], circleId: string) => {
    let circleIndex: circleIndex;
    const circle = govCircles.find(({ id }, index) => {
        if (id === circleId) {
            circleIndex = index as circleIndex
            return true
        }
    })
    return { circle, circleIndex }
}