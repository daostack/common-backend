import { BasicArgsProposal, basicArgsProposal } from "./basicArgsProposal";
import { number, string, mixed } from 'yup'


export enum ALLOCATE_FUNDS_TO {
    subcommon = 'subcommon',
    proposer = 'proposer'
}

export const fundsAllocationArgs = basicArgsProposal.shape({
    amount: number().min(0).required(),
    subcommonId: string().uuid().optional(),
    to: mixed<ALLOCATE_FUNDS_TO>().oneOf(Object.values(ALLOCATE_FUNDS_TO)).required()
})

export interface FundsAllocationArgs extends BasicArgsProposal {
    amount: number
    to: ALLOCATE_FUNDS_TO
    subcommonId?: string
}
