import { number } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const assignCircleArgs = basicArgsProposal.shape({
    circle: number().min(0).max(31).required()
})

export interface AssignCircleArgs extends BasicArgsProposal {
    circle: number
}
