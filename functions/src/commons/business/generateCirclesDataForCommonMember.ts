import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { PROPOSALS } from "../../shared/enums/governance/PROPOSALS";
import { CircleIndex } from "../../shared/interfaces/governance/Circles";
import { Governance } from "../../shared/interfaces/governance/Governance";
import { circleIndexGuard } from "../../util/circleIndexGuard";
import { CommonError } from "../../util/errors";
import { generateCirclesBinaryNumber } from "../../util/helpers/circlesBinary";

export const generateCirclesDataForCommonMember = (
    governanceCircles: Governance['circles'],
    circlesIndexes: CircleIndex[]
) => {
    const uniqueCirclesIndexes = new Set(circlesIndexes)

    const circleIdsByHierarchy = new Set<string>();

    circlesIndexes.forEach(index => {
        const circle = governanceCircles[index]
        if (!circle) throw new CommonError("could not find cirlce in governance", index)
        circleIdsByHierarchy.add(circle.id)

        if (circle.hierarchy) {
            Object.values(governanceCircles).forEach(govCircle => {
                if (govCircle?.hierarchy && circle.hierarchy &&
                    govCircle.hierarchy.tier < circle.hierarchy.tier &&
                    !circle.hierarchy.exclusions.find(tier => govCircle.hierarchy && govCircle.hierarchy.tier === tier))
                    circleIdsByHierarchy.add(govCircle.id)
            })
        }
    })

    type ASSIGN_OR_REMOVE = PROPOSALS.ASSIGN_CIRCLE | PROPOSALS.REMOVE_CIRCLE;

    const allowedActions = new Set<ACTIONS>()
    const allowedProposals = new Set<Exclude<PROPOSALS, ASSIGN_OR_REMOVE>>()
    const assignCircleProposal = new Set<string>()
    const removeCircleProposal = new Set<string>()

    circleIdsByHierarchy.forEach(circleId => {
        const circle = Object.entries(governanceCircles).find(([index, circle]) => {

            if (circle.id === circleId) {
                uniqueCirclesIndexes.add(circleIndexGuard(index))
                return true
            }
        })

        if (!circle) throw new CommonError("could not find cirlce in governance", { circleId, governanceCircles })

        Object.keys(circle[1].allowedActions).forEach((action) => {
            allowedActions.add(action as ACTIONS)
        })

        Object.keys(circle[1].allowedProposals).forEach((proposal) => {

            if (proposal === PROPOSALS.ASSIGN_CIRCLE || proposal === PROPOSALS.REMOVE_CIRCLE) {
                Object.keys(circle[1].allowedProposals[proposal] as Record<string, boolean>).forEach((circleId) => {
                    if (proposal === PROPOSALS.ASSIGN_CIRCLE) assignCircleProposal.add(circleId)
                    if (proposal === PROPOSALS.REMOVE_CIRCLE) removeCircleProposal.add(circleId)
                })
            } else {
                allowedProposals.add(proposal as Exclude<PROPOSALS, ASSIGN_OR_REMOVE>)
            }
        })
    })

    const circlesBin = generateCirclesBinaryNumber(circlesIndexes)

    const circlesMap = circlesIndexes.reduce((prev, next) => {
        const circle = governanceCircles[next];
        if (!circle) throw new CommonError("could not find cirlce in governance", { circleIndex: next, governanceCircles })
        return { ...prev, [next]: circle.id }
    }, {})

    return {
        circles: { bin: circlesBin, map: circlesMap },
        allowedActions: [...allowedActions].reduce((prev, next) => {
            return { ...prev, [next]: true }
        }, {}),
        allowedProposals: [...allowedProposals].reduce((prev, next) => {
            return { ...prev, [next]: true }
        }, {
            ...(assignCircleProposal.size && {
                [PROPOSALS.ASSIGN_CIRCLE]: [...assignCircleProposal].reduce((prev, next) => {
                    return { ...prev, [next]: true }
                }, {})
            }),
            ...(removeCircleProposal.size && {
                [PROPOSALS.REMOVE_CIRCLE]: [...removeCircleProposal].reduce((prev, next) => {
                    return { ...prev, [next]: true }
                }, {})
            })
        }),
    }
}