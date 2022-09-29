import { basicArgsProposal } from "./basicArgsProposal";
import { number, string, InferType } from 'yup'


export enum ALLOCATE_FUNDS_TO {
    subcommon = 'subcommon',
    proposer = 'proposer',
    otherMember = 'otherMember'
}

export const fundsAllocationArgs = basicArgsProposal.shape({
    amount: number().min(0).required(),
    subcommonId: string().uuid().optional(),
    otherMemberId: string().optional(),
    to: string().oneOf(Object.values(ALLOCATE_FUNDS_TO)).defined().required()
})

export type FundsAllocationArgs = InferType<typeof fundsAllocationArgs>