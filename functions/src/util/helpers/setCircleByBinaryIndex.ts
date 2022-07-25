import { merge } from "lodash";
import { Circle } from "../../shared/interfaces/governance/Circles";
import { CommonError } from "../errors";
import { generateCirclesBinaryNumber, numberToBinary } from "./circlesBinary";

export enum SET_CIRCLES_BINARY_ACTION {
    ASSIGN = 'ASSIGN',
    REMOVE = 'REMOVE'
}

interface SetCirclesByBinary {
    govCircles: Circle[]
    commonMemberCircles: number
    index: number,
    action: SET_CIRCLES_BINARY_ACTION
}

export const setCircleByBinaryIndex = (payload: SetCirclesByBinary) => {

    const { govCircles, commonMemberCircles, index, action } = payload;

    if (!govCircles || !commonMemberCircles || index < 0 || index > 31 || !action) throw new CommonError("bad arguments (setCircleByBinaryIndex)", payload)

    const binaryCirclesArray = Array.from(numberToBinary(commonMemberCircles), Number);

    if (!!binaryCirclesArray[index] && action === SET_CIRCLES_BINARY_ACTION.ASSIGN) throw new CommonError('circle already assigned to user', payload)
    if (!binaryCirclesArray[index] && action === SET_CIRCLES_BINARY_ACTION.REMOVE) throw new CommonError('circle already removed user', payload)

    binaryCirclesArray[index] = action === SET_CIRCLES_BINARY_ACTION.ASSIGN ? 1 : 0

    const newCircleBinary = generateCirclesBinaryNumber(binaryCirclesArray);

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