import { InferType, string } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";


export const removeCircleArgs = basicArgsProposal.shape({
    circleId: string().uuid().required(),
    userId: string().required()

})

export type RemoveCircleArgs = InferType<typeof removeCircleArgs>
