import * as z from 'zod';
import { ReportFlag, Proposal, EventType } from '@prisma/client';

import { prisma } from '@toolkits';
import { NotFoundError } from '@errors';
import { eventService } from '@services';

const schema = z.object({
    id: z.string().nonempty().uuid(),

    flag: z.enum(Object.keys(ReportFlag) as [(keyof typeof ReportFlag)]),
});

export const changeProposalVisibilityCommand = async (payload: z.infer<typeof schema>): Promise<Proposal> => {
  // Validate the payload
  schema.parse(payload);

  const { id, flag } = payload;

  // Find the proposal before the update
  const proposalBefore = await prisma.proposal.findUnique({
    where: {
      id
    }
  });

  if (!proposalBefore) {
    throw new NotFoundError('Cannot find the proposal for update!', id);
  }

  // Update the proposal visibility flag
  const proposalAfter = await prisma.proposal.update({
    where: {
      id
    },
    data: {
      flag
    },
  });

  // Create event about updating of the proposal visibility
  eventService.create({
    type: 'ProposalVisibilityChanged', // TODO: revise creating/using of new event types
    proposalId: id
  });

  // Return the updated discussion message
  return proposalAfter;
};