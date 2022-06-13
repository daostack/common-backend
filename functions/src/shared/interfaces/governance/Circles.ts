import { ACTIONS } from "../../enums/governance/ACTIONS"
import { PROPOSALS } from "../../enums/governance/PROPOSALS"
import { Reputation } from "./Reputation"

export type circleIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
    | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19
    | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29
    | 30 | 31

export interface Circle {
    name: string,
    reputation: Partial<Reputation>, // each property will be mapped to a validation function that recieves the value, i.e: minContribution(number) => number > minContributionNumber
    id: string,
    allowedActions: {
        [key in ACTIONS]?: true
    },
    allowedProposals: {
        [key in PROPOSALS]?: true
    }
}
export type Circles = Circle[]