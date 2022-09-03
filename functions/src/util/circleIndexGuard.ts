import { circleIndex } from "../shared/interfaces/governance/Circles"
import { CommonError } from "./errors"

export const circleIndexGuard = (n: number) => {
    if (n < 0 || n > 31) throw new CommonError("Circle index (n < 0 || n > 31) validation failed", n)

    return n as circleIndex;
}