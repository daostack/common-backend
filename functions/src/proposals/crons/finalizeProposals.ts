import * as functions from 'firebase-functions';

import { proposalsDb } from '../db';
import {
  isExpired,
  finalizeProposal,
} from '../business';

export const finalizeProposals = functions.pubsub
  .schedule('*/5 * * * *') // At every 5th minute
  .onRun(async () => {
    const proposals = await proposalsDb.getMany({ state: 'countdown' });

    const promiseArray: Promise<void>[] = [];

    for (const proposal of proposals) {
      promiseArray.push((async () => {
        if (await isExpired(proposal)) {
          logger.info(
            `Finalizing expired proposal with ID: ${proposal.id}`,
            {
              proposal,
            },
          );

          await finalizeProposal(proposal);
        }
      })());
    }

    await Promise.all(promiseArray);
  });
