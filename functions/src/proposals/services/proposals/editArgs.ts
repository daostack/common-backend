import * as yup from 'yup';
import { basicArgsProposal } from '../../../shared/schemas/governance/basicArgsProposal'
import { Proposal } from '../../../shared/interfaces/proposals/Proposal'
import { proposalsDb } from "../../db/proposals"

export const editArgsPayload = basicArgsProposal.pick(['description', 'images', 'links', 'files']);

export type EditArgsPayload = yup.InferType<typeof editArgsPayload>

export const editProposalArgs = async (proposal: Proposal, args: EditArgsPayload) => {
    return await proposalsDb.update(proposal.id, {
        data: {
            args,
        }
    })
}
