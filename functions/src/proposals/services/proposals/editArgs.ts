import { basicArgsProposal } from '../../../shared/schemas/governance/basicArgsProposal'
import * as yup from 'yup';
import { PROPOSALS } from "../../../shared/enums/governance/PROPOSALS"
import { Proposal } from '../../../shared/interfaces/proposals/Proposal'
import { proposalsDb } from "../../db/proposals"

export const editArgsPayload = basicArgsProposal.pick(['description', 'images', 'links', 'files']).shape({
    type: yup.string().oneOf([PROPOSALS.MEMBER_ADMITTANCE]).required(),
});

export type EditArgsPayload = yup.InferType<typeof editArgsPayload>

export const editProposalArgs = async (proposal: Proposal, args: EditArgsPayload) => {
    if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
        return await proposalsDb.update(proposal.id, {
            data: {
                args,
            }
        })
    }
}
