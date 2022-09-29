import { CircleIndex } from "../../shared/interfaces/governance/Circles";
import { circleIndexGuard } from "../circleIndexGuard";
import { CommonError } from "../errors";

export const generateCirclesBinaryNumber = (circles: CircleIndex[]) => {
    const circlesSet = new Set(circles)

    if (circlesSet.size > 32) throw new CommonError("bad circle index", circlesSet)

    let binary = '';

    for (let i = 0; i < 32; i++) {
        if (circlesSet.has(circleIndexGuard(i))) binary = binary + '1'
        else binary = binary + 0
    }

    return parseInt(binary, 2)
}

export const numberToBinary = (n: number) => {
    const padding = '0'.repeat(Math.clz32(n));
    return padding + (n >>> 0).toString(2)
}
