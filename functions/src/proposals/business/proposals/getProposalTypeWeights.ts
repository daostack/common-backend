import { governanceDb } from "../../../governance/db"
import { PROPOSALS } from "../../../shared/enums/governance/PROPOSALS"
import { Weight } from "../../../shared/interfaces/governance/proposals/BaseProposal"
import { CommonError } from "../../../util/errors"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"

export async function getProposalTypeWeights(
  type: PROPOSALS,
  args: { commonId: string; circleId?: string }
): Promise<Weight[]> {
  const governance = await governanceDb.get({ commonId: args.commonId }, true)
  const { proposals } = governance

  let proposalWeights: Weight[]

  if (type === PROPOSALS.ASSIGN_CIRCLE || type === PROPOSALS.REMOVE_CIRCLE) {
    if (!args.circleId) {
      throw new CommonError("circleId is required", {
        type,
        governance,
      })
    }

    findGovCircleWithIndex(governance.circles, args.circleId)

    const proposalDefinition = proposals[type]

    if (!proposalDefinition)
      throw new CommonError("Proposal type is not defined in governance", {
        type,
        governance,
      })

    const proposalGovDefinition = proposalDefinition[args.circleId]

    if (typeof proposalGovDefinition === "undefined")
      throw new CommonError("Proposal type is not defined in governance", {
        type,
        governance,
      })

    proposalWeights = proposalGovDefinition.global.weights
  } else {
    const proposalDefinition = proposals[type]

    if (!proposalDefinition)
      throw new CommonError("Proposal type is not defined in governance", {
        type,
        governance,
      })

    proposalWeights = proposalDefinition.global.weights
  }
  return proposalWeights
}
