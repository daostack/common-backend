import { NextFunction, Request, Response } from 'express';
import { responseExecutor } from '../../util';
import { governanceSchema } from '../../shared/schemas/governance/governanceDraft'
import { governanceService } from '../services';
import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { v4 } from 'uuid';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { commonsDb } from '../../commons/db';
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

            // await commonsDb.get(validatedGovernanceDraft.commonId);

            try {
                await governanceDb.get({ commonId: validatedGovernanceDraft.commonId })
            } catch (e) {
                logger.notice("could not find governance, creating...", validatedGovernanceDraft)
            }

            const { proposals, actions, circles, tokenPool, consequences, commonId, unstructuredRules } = validatedGovernanceDraft;

            const formattedUnstructuredRules = unstructuredRules.reduce((prev, next) => ({ ...prev, [v4()]: next }), {})

            const formattedProposals = {};

            (Object.keys(proposals) as Array<keyof typeof proposals>).forEach((proposalKey: PROPOSALS) => {
                formattedProposals[proposalKey] = {
                    limitiations: proposals[proposalKey].limitations,
                    global: {
                        ...proposals[proposalKey].global,
                        quorum: proposals[proposalKey].global.quorum.reduce((prev, next) => ({ ...prev, [next.circleId]: { amount: next.amount } }), {})
                    }
                }
            })

            const formattedCircles = circles.reduce((prev, next) => ({ ...prev, [next.id]: next }), {})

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
