import Airtable from 'airtable';

import { ICommonEntity, IFundingRequestProposal } from '@common/types';

import { env } from '../../constants';
import { commonDb } from '../../common/database';
import { proposalDb } from '../../proposals/database';
import { paymentDb } from '../../circlepay/payments/database';
import { IPaymentEntity } from '../../circlepay/payments/types';

import { generatePaymentReport, generateCommonsReport, generateFundingRequestReport } from './reports';

const tableBase = Airtable.base(env.airtable.base);
const paymentsTable = tableBase(env.airtable.tables.payments);
const commonsTable = tableBase(env.airtable.tables.commons);
const payoutsTable = tableBase(env.airtable.tables.payouts);

export const updatePaymentsTable = async (payments: IPaymentEntity[]) => {
  const data = await generatePaymentReport(payments);
  const records: {
    recordId: string;
    paymentId: string;
  }[] = [];

  await paymentsTable.select({
    maxRecords: 500
  }).eachPage(async (recordsList, fetchNextPage) => {
    recordsList.forEach((r) => {
      records.push({
        recordId: r.id,
        paymentId: r.fields.paymentId
      });
    });

    await fetchNextPage();
  });

  const forUpdate = [];
  const forCreate = [];

  for (const row of data) {
    if (records.some(r => r.paymentId === row.paymentId)) {
      forUpdate.push({
        id: records.filter(r => r.paymentId === row.paymentId)[0].recordId,
        fields: row
      });
    } else {
      forCreate.push({
        fields: row
      });
    }
  }

  const updateChunks = splitIntoChunk(forUpdate, 10);
  const createChunks = splitIntoChunk(forCreate, 10);

  for (const chunk of updateChunks) {
    // eslint-disable-next-line no-await-in-loop
    await paymentsTable.update(chunk);
  }

  for (const chunk of createChunks) {
    // eslint-disable-next-line no-await-in-loop
    await paymentsTable.create(chunk);
  }
};

export const updateCommonsTable = async (commons: ICommonEntity[]) => {
  const data = await generateCommonsReport(commons);
  const records: {
    recordId: string;
    commonId: string;
  }[] = [];


  await commonsTable.select({
    maxRecords: 500
  }).eachPage(async (recordsList, fetchNextPage) => {
    recordsList.forEach((r) => {
      records.push({
        recordId: r.id,
        commonId: r.fields.commonId
      });
    });

    await fetchNextPage();
  });

  const forUpdate = [];
  const forCreate = [];

  for (const row of data) {
    if (records.some(r => r.commonId === row.commonId)) {
      forUpdate.push({
        id: records.filter(r => r.commonId === row.commonId)[0].recordId,
        fields: row
      });
    } else {
      forCreate.push({
        fields: row
      });
    }
  }

  const updateChunks = splitIntoChunk(forUpdate, 10);
  const createChunks = splitIntoChunk(forCreate, 10);

  for (const chunk of updateChunks) {
    // eslint-disable-next-line no-await-in-loop
    await commonsTable.update(chunk);
  }

  for (const chunk of createChunks) {
    // eslint-disable-next-line no-await-in-loop
    await commonsTable.create(chunk);
  }
};

export const updateFundingProposalsTable = async (proposals: IFundingRequestProposal[]) => {
  const data = await generateFundingRequestReport(proposals);
  const records: {
    recordId: string;
    proposalId: string;
  }[] = [];


  await payoutsTable.select({
    maxRecords: 500
  }).eachPage(async (recordsList, fetchNextPage) => {
    recordsList.forEach((r) => {
      records.push({
        recordId: r.id,
        proposalId: r.fields.proposalId
      });
    });

    await fetchNextPage();
  });

  const forUpdate = [];
  const forCreate = [];

  for (const row of data) {
    if (records.some(r => r.proposalId === row.proposalId)) {
      forUpdate.push({
        id: records.filter(r => r.proposalId === row.proposalId)[0].recordId,
        fields: row
      });
    } else {
      forCreate.push({
        fields: row
      });
    }
  }

  const updateChunks = splitIntoChunk(forUpdate, 10);
  const createChunks = splitIntoChunk(forCreate, 10);

  for (const chunk of updateChunks) {
    // eslint-disable-next-line no-await-in-loop
    await payoutsTable.update(chunk);
  }

  for (const chunk of createChunks) {
    // eslint-disable-next-line no-await-in-loop
    await payoutsTable.create(chunk);
  }
};


export const updateTables = async () => {
  const payments = await paymentDb.getMany({
    status: [
      'confirmed',
      'paid'
    ]
  });

  const fundingProposals = await proposalDb.getMany({
    type: 'fundingRequest',
    state: [
      'passed',
      'passedInsufficientBalance'
    ]
  });

  const commons = await commonDb.getMany({});

  await updatePaymentsTable(payments);
  await updateCommonsTable(commons);
  await updateFundingProposalsTable(fundingProposals as IFundingRequestProposal[]);
};

const splitIntoChunk = (arr: any[], chunk: number) => {
  const chunks = [];

  for (let i = 0; i < arr.length; i += chunk) {
    chunks.push(arr.slice(i, i + chunk));
  }

  return chunks;
};