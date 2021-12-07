import { createTestCommon } from './createTestCommon';
import { createTestFundingRequest, createTestJoinRequest } from './createTestProposal';
import { proposalsApp } from './supertests';
import { getTestAuthToken } from './auth';
import { IProposal } from '../../functions/src/shared/interfaces/IProposal';
import { ICommon } from '../../functions/src/shared/interfaces/ICommon';
import { IVote } from '../../functions/src/shared/interfaces/IVote';

export const createTestVote = async ({
 common = null,
 proposal = null,
 voterId = 'test-creator',
 commonCreatorId = 'test-creator',
 proposalCreatorId = 'test-proposer',
 proposalType = 'join',
 outcome = 'approved'
}: {
  common: ICommon,
  proposal: IProposal,
  voterId: string,
  commonCreatorId: string,
  proposalCreatorId: string,
  proposalType: 'join' | 'fundingRequest',
  outcome: 'approved' | 'rejected'
}): Promise<IVote> => {
  const authToken = await getTestAuthToken(voterId);

  if (!common) {
    common = await createTestCommon(commonCreatorId);
  }

  if (proposal) {
    proposal = proposalType === 'join'
      ? await createTestJoinRequest({
        proposerId: proposalCreatorId,
        common
      })
      : await createTestFundingRequest({
        proposerId: proposalCreatorId,
        common
      });
  }

  const response = await proposalsApp
    .post('/create/vote')
    .send({
      proposalId: proposal.id,
      outcome
    })
    .set({
      Authorization: authToken
    });

  return response.body as IVote
};