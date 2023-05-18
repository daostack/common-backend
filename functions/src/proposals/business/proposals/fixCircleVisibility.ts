import { Governance } from '../../../shared/interfaces/governance/Governance';
import { Weight } from '../../../shared/interfaces/governance/proposals/BaseProposal';

export function fixProposalCircleVisibility(params: { circleVisibility: string[]; weights: Weight[]; governance: Governance }): string[] {
    const { governance } = params
    const circleVisibilitySet = new Set(params.circleVisibility)

    const votingCirclesSet = new Set(
        params.weights.flatMap((weight) => Object.values(weight.circles.map))
    )
    const allCircles = Object.values(governance.circles)
    Array.from(votingCirclesSet).forEach((circleId) => {
        const currentCircle = allCircles.find((circle) => circle.id === circleId)
        const currentCircleHierarchy = currentCircle?.hierarchy
        if (!currentCircle || currentCircleHierarchy == null) {
            return
        }
        const higherCircles = Object.values(governance.circles).filter(
            (circle) =>
                circle.hierarchy !== null &&
                circle.hierarchy.exclusions.length === 0 &&
                circle.hierarchy.tier > currentCircleHierarchy.tier
        )
        higherCircles.forEach((circle) => {
            votingCirclesSet.add(circle.id)
        })
    })

    Array.from(votingCirclesSet).forEach((circleId) => {
        circleVisibilitySet.add(circleId)
    });
  
    return Array.from(circleVisibilitySet)
}