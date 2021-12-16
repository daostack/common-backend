/* eslint-disable no-console */
import admin, {CreateUserRef} from '../firebase';
import fs from 'fs';
import {ICommon, IUser} from '../../functions/src/shared/interfaces';
import {pick} from 'lodash';
import converter from 'json-2-csv';

class ExportBalances {
  users?: Record<string, IUser>;
  commons: ICommon[];
  constructor(commons: ICommon[]) {
    this.commons = commons;
  }

  formatFounder = (common: ICommon) => {
    const getFounder = (common: ICommon) => {
      const founderId = common.members.find(
        (member) => member.permission === 'founder'
      )?.userId;
      if (founderId && founderId in this.users) {
        return this.users[founderId];
      }
      return null;
    };

    const founder = getFounder(common);
    return {
      founder:
        (founder &&
          (founder.displayName ||
            `${founder.firstName} ${founder.lastName}`)) ||
        '',
      founderId: founder?.uid || '',
      founderEmail: founder?.email || ''
    };
  };

  createCommonRow = (common: ICommon) => ({
    id: common.id,
    name: common.name,
    balance: `${common.balance}`,
    members: common.members.map((member) => member.userId).length,
    raise: common.raised,
    ...this.formatFounder(common)
  });
  // Circle expects USD in dollars, we store in cents,
  get balances() {
    if (!this.users) {
      throw new Error('missing users');
    }

    return this.commons.reduce((map: Record<string, any>, common: ICommon) => {
      return {
        ...map,
        [common.id]: this.createCommonRow(common)
      };
    }, {});
  }
  getUsers = async (): Promise<void> => {
    const userRefs: admin.firestore.DocumentReference[] = this.commons
      .reduce((userIds: Array<string>, common: ICommon) => {
        common.members.forEach(({userId}) => {
          if (!userIds.includes(userId)) {
            userIds.push(userId);
          }
          return userIds;
        });
        return userIds;
      }, [] as string[])
      .map(CreateUserRef);

    this.users = await admin
      .firestore()
      .getAll(...userRefs)
      .then((snapshots) => {
        return snapshots.reduce(
          (acc, d) => ({
            ...acc,
            [d.data().uid]: pick(d.data(), [
              'uid',
              'firstName',
              'lastName',
              'fullName',
              'email'
            ])
          }),
          {}
        );
      });
  };
}

const main = async () => {
  try {
    const exportBalances = new ExportBalances(
      await await admin
        .firestore()
        .collection('daos')
        .where('balance', '!=', 0)
        .orderBy('balance')
        .get()
        .then((snapshots) => snapshots.docs.map((doc) => doc.data() as ICommon))
    );
    await exportBalances.getUsers();

    await fs.promises.writeFile(
      'balances.csv',
      await converter.json2csvAsync(Object.values(exportBalances.balances))
    );
    // await fs.promises.writeFile('data.csv', csv);
  } catch (error) {
    console.log('error', error);
  }
};

main();
