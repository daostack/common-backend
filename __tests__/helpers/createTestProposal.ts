import { v4 } from 'uuid';

import { getTestAuthToken } from './auth';
import { createTestCommon } from './createTestCommon';
import { proposalsApp } from './supertests';
import { IJoinRequestProposal } from '../../functions/src/shared/interfaces/IJoinRequestProposal';

const validJoinData = (commonId: string) => ({
  commonId,
  description: 'I wanna be a part',
  funding: 50000,
  cardId: 'cardId'
});

const validFundingData = (commonId: string) => ({
  commonId,
  description: 'I wanna be a part',
  amount: 50000,

});

export const createTestJoinRequest = async ({
  proposerId = 'test-user-proposer',
  commonCreatorId = 'test-user',
  common = null
} = {}): Promise<IJoinRequestProposal> => {
  const authToken = await getTestAuthToken(proposerId);

  if (!common) {
    common = createTestCommon(commonCreatorId);
  }

  const response = await proposalsApp
    .post('/create/join')
    .send(validJoinData(common.id))
    .set({
      Authorization: authToken
    });

  return response.body as IJoinRequestProposal;
};

export const createTestFundingRequest = async ({
  proposerId = v4(),
  commonCreatorId = v4(),
  common = null
} = {}): Promise<IJoinRequestProposal> => {
  const authToken = await getTestAuthToken(proposerId);

  if (!common) {
    common = createTestCommon(commonCreatorId);
  }

  const response = await proposalsApp
    .post('/create/funding')
    .send(validFundingData(common.id))
    .set({
      Authorization: authToken
    });

  return response.body as IJoinRequestProposal;
};