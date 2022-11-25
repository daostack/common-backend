import { Transaction } from 'firebase-admin/firestore'
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { proposalsDb } from "../../db/proposals"


export const retract = async (proposalId: string, transaction: Transaction) =>
    await proposalsDb.transactional.update(transaction, proposalId, {
        state: PROPOSAL_STATE.RETRACTED
    })