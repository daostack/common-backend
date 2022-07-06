import { string } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const removeCircleArgs = basicArgsProposal.shape({
    circle: string().uuid().required(),
    userId: string().uuid().required()

})

export interface RemoveCircleArgs extends BasicArgsProposal {
    circle: string
    userId: string
}
