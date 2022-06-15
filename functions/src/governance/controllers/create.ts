import { NextFunction, Request, Response } from 'express';
import { v4 } from 'uuid';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db';
import { governanceService } from '../services';
import { ArgumentError, CommonError } from '../../util/errors';
import { responseExecutor } from '../../util';
import { governanceSchema } from '../../shared/schemas/governance/governanceDraft'
import { Governance } from '../../shared/interfaces/governance/Governance';
import { generateCirclesBinaryNumber } from '../../util/helpers/circlesBinary';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { Circle } from '../../shared/interfaces/governance/Circles';



const proposalValidationAndFormat = (circles, unformattedProposal) => {
    const usedCircles = {}
    const binaryWeights: { circles: number, value: number }[] = []
    let weightSum = 0

    unformattedProposal.global.weights.forEach((weight) => {
        weight.circles.forEach(number => {
            if (!circles[number]) throw new ArgumentError("circle doesnt exist in governance definition", number)
            if (usedCircles[number]) throw new ArgumentError("cant reuse circle in weight", unformattedProposal)
            else usedCircles[number] = number
        })
        weightSum = weightSum + weight.value;
        binaryWeights.push({ circles: generateCirclesBinaryNumber(weight.circles), value: weight.value })
    })

    if (weightSum !== 100) throw new ArgumentError("proposal with sum of weights is not 100", unformattedProposal)
    if (!binaryWeights.length) throw new ArgumentError("created a proposal definition without weights", unformattedProposal)

    const sortedWeights = binaryWeights.sort((a, b) => -a.value + b.value)

    return {
        ...unformattedProposal,
        global: {
            ...unformattedProposal.global,
            weights: sortedWeights
        }
    }
}


/**
 * The assumption is the common already exists as draft
 */
export const create = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const validatedGovernanceDraft = await governanceSchema.validate(req.body, { abortEarly: false })

            const common = await commonsDb.get(validatedGovernanceDraft.commonId);

            if (common.founderId !== userId) throw new CommonError("not founder of common, cant create governance", { userId, commonId: validatedGovernanceDraft.commonId })

            let existingGovernance: Governance | undefined;

            try {
                existingGovernance = await governanceDb.get({ commonId: validatedGovernanceDraft.commonId })
            } catch (e) {
                logger.notice("could not find governance, creating...", validatedGovernanceDraft)
            }

            if (existingGovernance) throw new ArgumentError("Governance for common already exists", { commonId: validatedGovernanceDraft.commonId })

            const { proposals, actions, circles, commonId, unstructuredRules } = validatedGovernanceDraft;

            const governanceActions = Object.keys(actions)
            const governanceProposals = Object.keys(proposals)

            const formattedProposals = {};

            const formattedCircles: Circle[] = circles.reduce((prev, next, index) => {

                const allowedActions = Object.keys(next.allowedActions);
                const allowedProposals = Object.keys(next.allowedProposals);

                const actionsContained = allowedActions.every(action => governanceActions.includes(action));
                const proposalsContained = allowedProposals.every(proposal => {
                    if (proposal === PROPOSALS.ASSIGN_CIRCLE || PROPOSALS.REMOVE_CIRCLE) return true
                    return governanceProposals.includes(proposal)
                });

                if (!actionsContained) throw new ArgumentError("actions in circle are not contained in the governance definition", next)
                if (!proposalsContained) throw new ArgumentError("proposals in circle are not contained in the governance definition", next)

                if (allowedProposals[PROPOSALS.ASSIGN_CIRCLE]) {
                    allowedProposals[PROPOSALS.ASSIGN_CIRCLE].every(circleIndex => circles[circleIndex])
                }

                if (allowedProposals[PROPOSALS.REMOVE_CIRCLE]) {
                    allowedProposals[PROPOSALS.REMOVE_CIRCLE].every(circleIndex => circles[circleIndex])
                }

                if (next.assignProposalDefinition) {
                    if (!formattedProposals[PROPOSALS.ASSIGN_CIRCLE]) formattedProposals[PROPOSALS.ASSIGN_CIRCLE] = {}
                    formattedProposals[PROPOSALS.ASSIGN_CIRCLE][index] = proposalValidationAndFormat(circles, next.assignProposalDefinition)
                    delete next.assignProposalDefinition
                }

                if (next.removeProposalDefinition) {
                    if (!formattedProposals[PROPOSALS.REMOVE_CIRCLE]) formattedProposals[PROPOSALS.REMOVE_CIRCLE] = {}
                    formattedProposals[PROPOSALS.REMOVE_CIRCLE][index] = proposalValidationAndFormat(circles, next.removeProposalDefinition)
                    delete next.removeProposalDefinition
                }

                const circle: Circle = { ...next, id: v4() };

                return [...prev, circle];
            }, []);

            (Object.keys(proposals) as Array<keyof typeof proposals>).forEach((proposalKey) => {
                formattedProposals[proposalKey] = proposalValidationAndFormat(circles, proposals[proposalKey])
            })

            const formattedUnstructuredRules = unstructuredRules.reduce((prev, next) => ({ ...prev, [v4()]: next }), {})

            const structuredGovernance = {
                proposals: formattedProposals,
                circles: formattedCircles,
                unstructuredRules: formattedUnstructuredRules,
                actions,
                commonId
            }

            return await governanceService.create(structuredGovernance);
        },
        {
            req,
            res,
            next,
            successMessage: `Created governance`
        }
    );
