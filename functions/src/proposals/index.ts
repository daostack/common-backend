import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { create as createVote, update as updateVote } from './controllers/votes';
import { create as createProposal } from './controllers/proposals';
import { commonApp, commonRouter } from '../util';

import * as triggers from './triggers';
import * as crons from './crons';

const proposals = commonRouter();

const proposalsRouter = commonRouter();

proposalsRouter.post('/vote', createVote);
proposalsRouter.patch('/vote', updateVote);

proposalsRouter.post('/create', createProposal);


export const proposalsApp = functions.runWith(RUNTIME_OPTIONS).https.onRequest(commonApp(proposals));

export const proposalsTriggers = triggers;
export const proposalsCrons = crons;
