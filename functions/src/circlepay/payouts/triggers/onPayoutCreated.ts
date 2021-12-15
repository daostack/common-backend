import { IEventTrigger } from '../../../util/types';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { CommonError } from '../../../util/errors';
import { env } from '../../../shared/configs/env';
import emailClient from './../../../notification/email';
import { payoutDb } from '../database';
import { bankAccountDb } from '../../backAccounts/database';
import { proposalDb } from '../../../proposals/database';
import { IProposalPayout } from '../../../shared/interfaces/IProposalPayout';
import { commonDb } from '../../../common/database';
import { CURRENCIES } from '../../../shared/enums/CURRENCIES';

export const onPayoutCreated: IEventTrigger = async (eventObj) => {
  if (eventObj.type !== EVENT_TYPES.PAYOUT_CREATED) {
    throw new CommonError(`onPayoutCreated was executed on ${ eventObj.type }`);
  }

  const payout = await payoutDb.get(eventObj.objectId);
  const wire = await bankAccountDb.get(payout.destination.id);

  const proposal = payout.type === 'proposal'
    ? await proposalDb.getProposal((payout as IProposalPayout).proposalIds[0])
    : null;

  const common = proposal
    ? await commonDb.get(proposal.commonId)
    : null;

  env.payouts.approvers.map((async (approver, index) => {
    const urlBase = process.env.NODE_ENV === 'dev'
      ? env.local
      : env.endpoints.base;

    const adminUrl = process.env.NODE_ENV === 'dev'
      ? env.admin.local
      : env.admin.url;

    await emailClient.sendTemplatedEmail({
      templateKey: 'approvePayout',
      to: approver,
      subjectStubs: null,
      emailStubs: {
        beneficiary: `${ wire.billingDetails.name }`,
        proposal: proposal
          ? (payout as IProposalPayout)?.proposalIds?.length > 1
            ? 'Batch Payout'
            : `${ (proposal.description as any).title } (${ proposal.id })`
          : 'Independent Payout',

        common: common
          ? `${ common.name } (${ common.id })`
          : 'Independent Payout',

        bankDescription: wire.description || 'The bank account has no description',
        bank: wire.bank.bankName,

        payoutId: payout.id,
        amount: (payout.amount / 100).toLocaleString('en-US', { style: 'currency', currency: CURRENCIES.USD }),
        url: `${ urlBase }/circlepay/payouts/approve?payoutId=${ payout.id }&index=${ index }&token=${ payout.security[index].token }`,
        adminUrl: `${ adminUrl }/financials/payouts/confirm?payoutId=${ payout.id }&index=${ index }&token=${ payout.security[index].token }`,
        fromEmail: env.mail.payoutEmail
      }
    });
  }));
};