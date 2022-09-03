import { InferType, string } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";


export const assignCircleArgs = basicArgsProposal.shape({
    circleId: string().uuid().required(),
    userId: string().required()
})

export type AssignCircleArgs = InferType<typeof assignCircleArgs>