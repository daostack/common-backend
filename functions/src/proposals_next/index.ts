import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import {
  commonApp,
  commonRouter,
} from '../util';
import {
  proposalsRouter,
  votesRouter,
} from './routers';

import * as triggers from './triggers';
import * as crons from './crons';

const proposals = commonRouter();

proposals.use('/', proposalsRouter)
proposals.use('/', votesRouter);

export const proposalsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(proposals));

export const proposalsTriggers = triggers;
export const proposalsCrons = crons;
