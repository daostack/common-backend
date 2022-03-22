import { ACTIONS } from "../../../enums/governance/ACTIONS"
import { CreateProposal } from "./CreateProposal"


export interface Actions {
    [ACTIONS.CREATE_PROPOSAL]: CreateProposal
    // Expended for each action
}