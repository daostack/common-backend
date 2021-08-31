import * as z from 'zod';
import { ReportFlag, Proposal, ReportType, ReportFor, EventType } from '@prisma/client';

import { prisma } from '@toolkits';
import { NotFoundError } from '@errors';
import { eventService } from '@services';

const schema = z.object({
    id: z.string().nonempty().uuid(),

    flag: z.enum(Object.keys(ReportFlag) as [(keyof typeof ReportFlag)]),
});

export const changeProposalVisibilityCommand = async (payload: z.infer<typeof schema>, userId: string): Promise<Proposal> => {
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

  // Update the proposal's visibility flag
  const proposalAfter = await prisma.proposal.update({
    where: {
      id
    },
    data: {
      flag
    }
  });

  // Save a record about who is changing the proposal's visibility
  await prisma.report.create({
    data: {
      proposalId: proposalAfter.id,
      for: [ReportFor.Spam],
      type: ReportType.ProposalReport,
      commonId: proposalAfter.commonId,
      reporterId: userId,
      note: 'The report is auto-created to save who\'s changed the proposal\'s visibility.'
    }
  });

  // Create event about updating of the proposal's visibility
  eventService.create({
    type: EventType.ProposalVisibilityChanged,
    proposalId: id
  });

  // Return the updated proposal
  return proposalAfter;
};