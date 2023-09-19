import { FieldValue } from "firebase-admin/firestore";
import { commonsDb } from "../../../commons/db/common";
import { Proposal } from "../../../shared/interfaces";
import { PROPOSALS } from "../../../shared/enums";

export const updateCommonProposalCount = async (
  proposal: Proposal,
  increment: number
) => {
  if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
    return;
  }
  const { commonId } = proposal.data.args;
  try {
    await commonsDb.update(
      { proposalCount: FieldValue.increment(increment) },
      commonId
    );
  } catch {
    logger.error("error updating common.proposalCount", { commonId });
  }
};
