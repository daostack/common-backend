import { string } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const assignCircleArgs = basicArgsProposal.shape({
    circle: string().uuid().required()
})

export interface AssignCircleArgs extends BasicArgsProposal {
    circle: string
}
