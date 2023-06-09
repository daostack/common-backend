import { basicArgsProposal } from "./basicArgsProposal";
import { string, InferType } from 'yup'
import { price } from "../price";


export enum ALLOCATE_FUNDS_TO {
    subcommon = 'subcommon',
    proposer = 'proposer',
    otherMember = 'otherMember'
}

export const fundsAllocationArgs = basicArgsProposal.shape({
    amount: price.required(),
    subcommonId: string().uuid().optional(),
    otherMemberId: string().optional(),
    to: string().oneOf(Object.values(ALLOCATE_FUNDS_TO)).defined().required()
})

export type FundsAllocationArgs = InferType<typeof fundsAllocationArgs>