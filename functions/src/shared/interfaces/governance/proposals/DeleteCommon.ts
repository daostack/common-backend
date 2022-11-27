import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { DeleteCommonArgs } from "../../../schemas/governance/deleteCommon"
import { Timestamp } from 'firebase-admin/firestore'

export interface DeleteCommon extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: DeleteCommonArgs
    },
    type: PROPOSALS.DELETE_COMMON

}
