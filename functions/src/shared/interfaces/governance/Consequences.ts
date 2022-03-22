import { CONSEQUENCES } from "../../enums/governance/CONSEQUENCES"
import { MATH } from "../../enums/MATH"


export interface Consequences {
    [CONSEQUENCES.CORRECT_VOTE]: {
        tokens: number,
        action: MATH.ADD
    },
    [CONSEQUENCES.POST_REPORTED]: {
        tokens: number,
        action: MATH.SUBTRACT
    },
    [CONSEQUENCES.PROPOSAL_ACCEPTED]: {
        tokens: number,
        action: MATH.ADD
    },
    [CONSEQUENCES.PROPOSAL_REJECTED]: {
        tokens: number,
        action: MATH.SUBTRACT
    },
    [CONSEQUENCES.CORRECT_VOTE]: {
        tokens: number,
        action: MATH.ADD
    },
    [CONSEQUENCES.WRONG_VOTE]: {
        tokens: number,
        action: MATH.SUBTRACT
    }
}
