import { string } from "yup";
import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";


export const removeCircleArgs = basicArgsProposal.shape({
    circleId: string().uuid().required(),
    userId: string().required()

})

export interface RemoveCircleArgs extends BasicArgsProposal {
    circleId: string,
    userId: string
}
