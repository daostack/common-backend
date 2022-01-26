import payload from './service-account/ServiceAccount.json';
// BEGIN: this will load the service account needs to happen first.
import {
  initializeApp,
  ServiceAccount
} from '../functions/src/financial-reports/script.initialize';

initializeApp(payload as ServiceAccount);
// END start normal import:

import fs from 'fs';
import {createPayinsReport} from '../functions/src/financial-reports';

const saveToFile = ([name, object]: [string, string]) =>
  fs.promises.writeFile(`${name}.csv`, object);

createPayinsReport()
  .then((entries) => Promise.all(entries.map(saveToFile)))
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.log(error);
  });
