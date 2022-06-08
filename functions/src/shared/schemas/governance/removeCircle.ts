import { number } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const removeCircleArgs = basicArgsProposal.shape({
    circle: number().min(0).max(31).required()

})

export interface RemoveCircleArgs extends BasicArgsProposal {
    circle: number
}
