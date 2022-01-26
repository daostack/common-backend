import {ReportName} from './reports/types';
import {
  QuerySnapshot,
  MapToCollection,
  BatchProcessFn,
  getAllCollectionDocuments
} from './firebase';
import {PayinData, PayinDataError} from './payins';
import converter from 'json-2-csv';
import {reportCreators} from './reports';

const createBachProcessFn = (
  errors: PayinDataError[]
): BatchProcessFn<'payments', PayinData> => {
  const paymentRecordSnapshotToPaymentsData = MapToCollection<
    'payments',
    PayinData
  >(async (docSnap) => new PayinData(docSnap.data()));
  return async (snap: QuerySnapshot<'payments'>) => {
    const payments = await paymentRecordSnapshotToPaymentsData(snap);
    const localErrors = await PayinData.update(payments);
    errors.push(...localErrors);
    return payments;
  };
};

const prependEntry =
  <S extends string>(name: S) =>
  <T>(value: T): [S, T] =>
    [name, value];

export const createPayinsReport = async () => {
  try {
    const errors: PayinDataError[] = [];
    const payins = await getAllCollectionDocuments(
      'payments',
      createBachProcessFn(errors)
    );
    /* eslint-disable-next-line no-console */
    console.log(
      'createPayinsReport errors:',
      PayinDataError.groupErrors(
        errors,
        PayinDataError.defaultGroupErrorsUpdate
      )
    );

    return Promise.all(
      Object.entries(reportCreators).map(async ([reportName, reportCreator]) =>
        reportCreator(payins)
          .then((report) =>
            converter.json2csvAsync(
              // convert to json first so that CurrencyAmount (and potentially other classes can convert to the final value
              JSON.parse(JSON.stringify(report))
            )
          )
          .then(prependEntry<ReportName>(reportName as ReportName))
      )
    );
  } catch (error) {
    /* eslint-disable-next-line no-console */
    console.log('error', error);
  }
};
