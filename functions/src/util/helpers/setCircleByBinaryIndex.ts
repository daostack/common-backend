import { merge } from "lodash";
import { Circle, CircleIndex } from "../../shared/interfaces/governance/Circles";
import { circleIndexGuard } from "../circleIndexGuard";
import { CommonError } from "../errors";
import { generateCirclesBinaryNumber, numberToBinary } from "./circlesBinary";

export enum SET_CIRCLES_BINARY_ACTION {
    ASSIGN = 'ASSIGN',
    REMOVE = 'REMOVE'
}

interface SetCirclesByBinary {
    govCircles: Circle[]
    commonMemberCircles: number
    index: CircleIndex,
    action: SET_CIRCLES_BINARY_ACTION
}

export const setCircleByBinaryIndex = (payload: SetCirclesByBinary) => {

    const { govCircles, commonMemberCircles, index, action } = payload;

    if (!govCircles || !commonMemberCircles || index < 0 || index > 31 || !action) throw new CommonError("bad arguments (setCircleByBinaryIndex)", payload)

    const binaryCirclesArray = Array.from(numberToBinary(commonMemberCircles), Number); // [1,1,1,0,0,0,0,...] not a circleIndex array!

    let circleIndexArray = binaryCirclesArray.reduce<CircleIndex[]>((prev, curr, currIndex) => {
        if (curr) prev.push(circleIndexGuard(currIndex))
        return prev
    }, [])

    if (!!binaryCirclesArray[index] && action === SET_CIRCLES_BINARY_ACTION.ASSIGN) throw new CommonError('circle already assigned to user', payload)
    if (!binaryCirclesArray[index] && action === SET_CIRCLES_BINARY_ACTION.REMOVE) throw new CommonError('circle already removed user', payload)

    if (action === SET_CIRCLES_BINARY_ACTION.ASSIGN) circleIndexArray.push(index)

    if (action === SET_CIRCLES_BINARY_ACTION.REMOVE) circleIndexArray = circleIndexArray.filter(i => i !== index)

    const newCircleBinary = generateCirclesBinaryNumber(circleIndexArray);

    let allowedProposals = {}
    let allowedActions = {}

    const circles = Array.from(numberToBinary(newCircleBinary), Number)

    circles.forEach((bin, index) => {
        if (bin) {
            allowedActions = merge(allowedActions, govCircles[index].allowedActions)
            allowedProposals = merge(allowedProposals, govCircles[index].allowedProposals)
        }
    })

    return { allowedActions, allowedProposals, newCircleBinary }
}