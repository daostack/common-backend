import { ACTIONS } from "../../../enums/governance/ACTIONS"

export interface BaseAction {
    cost: number
    type: ACTIONS
}
