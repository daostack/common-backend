import { Circle } from "../../shared/interfaces/governance/Circles";

export const findGovCircleWithIndex = (govCircles: Circle[], circleId: string) => {
    let circleIndex: number;
    const circle = govCircles.find(({ id }, index) => {
        if (id === circleId) {
            circleIndex = index
            return true
        }
    })
    return { circle, circleIndex }
}