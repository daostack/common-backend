import { NextFunction, Request, Response } from 'express';
import { v4 } from 'uuid';
import { governanceDb } from '../db';
import { commonsDb } from '../../commons/db';
import { governanceService } from '../services';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { ArgumentError } from '../../util/errors';
import { responseExecutor } from '../../util';
import { governanceSchema } from '../../shared/schemas/governance/governanceDraft'
import { Governance } from '../../shared/interfaces/governance/Governance';
import { Proposals } from '../../shared/interfaces/governance/proposals';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';



/**
 * The assumption is the common already exists as draft
 */
export const create = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            // const { user: { uid: userId } } = req;

            const validatedGovernanceDraft = await governanceSchema.validate(req.body, { abortEarly: false })

            await commonsDb.get(validatedGovernanceDraft.commonId);

            let existingGovernance: Governance | undefined;

            try {
                existingGovernance = await governanceDb.get({ commonId: validatedGovernanceDraft.commonId })
            } catch (e) {
                logger.notice("could not find governance, creating...", validatedGovernanceDraft)
            }

            if (existingGovernance) throw new ArgumentError("Governance for common already exists", { commonId: validatedGovernanceDraft.commonId })

            const { proposals, actions, circles, tokenPool, consequences, commonId, unstructuredRules } = validatedGovernanceDraft;

            const governanceActions = Object.keys(actions)
            const governanceProposals = Object.keys(proposals)

            const formattedCircles = circles.reduce((prev, next) => {

                const allowedActions = Object.keys(next.allowedActions);
                const allowedProposals = Object.keys(next.allowedProposals);

                const actionsContained = allowedActions.every(action => governanceActions.includes(action));
                const proposalsContained = allowedProposals.every(proposal => governanceProposals.includes(proposal));

                if (!actionsContained) throw new ArgumentError("actions in circle are not contained in the governance definition", next)
                if (!proposalsContained) throw new ArgumentError("proposals in circle are not contained in the governance definition", next)

                return ({ ...prev, [next.id]: next });
            }, {})

            const formattedProposals = {};

            (Object.keys(proposals) as Array<keyof typeof proposals>).forEach((proposalKey: PROPOSALS) => {
                formattedProposals[proposalKey] = {
                    limitiations: proposals[proposalKey].limitations,
                    global: {
                        ...proposals[proposalKey].global,
                        quorum: proposals[proposalKey].global.quorum.reduce((prev: Partial<Proposals>, next: { circleId: string; amount: number; }) => ({ ...prev, [next.circleId]: { amount: next.amount } }), {})
                    }
                }
            })

            const formattedUnstructuredRules = unstructuredRules.reduce((prev, next) => ({ ...prev, [v4()]: next }), {})

            const structuredGovernance: Omit<Governance, BaseEntity> = {
                proposals: formattedProposals as Partial<Proposals>,
                circles: formattedCircles,
                unstructuredRules: formattedUnstructuredRules,
                actions,
                consequences,
                tokenPool,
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
