import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";
import { number } from 'yup'


export const fundsAllocationArgs = basicArgsProposal.shape({
    amount: number().min(0).required()
})

export interface FundsAllocationArgs extends BasicArgsProposal {
    amount: number
}
