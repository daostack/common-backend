import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { DeleteCommonArgs } from "../../../schemas/governance/deleteCommon"
import { firestore } from "firebase-admin"

export interface DeleteCommon extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: DeleteCommonArgs
    },
    type: PROPOSALS.DELETE_COMMON

}
