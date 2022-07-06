import { string } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const assignCircleArgs = basicArgsProposal.shape({
    circleId: string().uuid().required(),
    userId: string().uuid().required()
})

export interface AssignCircleArgs extends BasicArgsProposal {
    circleId: string
    userId: string
}
