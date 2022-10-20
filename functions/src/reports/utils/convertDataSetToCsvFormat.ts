/* eslint-disable no-prototype-builtins */
import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;

export const convertDataSetToCsvFormat = (dataSet: Array<Record<string, any>>) => {
    if (!dataSet) return null;

    const flattenData = (rawData: Record<string, any>) => {
        const flattenKeys: Record<string, any> = {};

        for (const i in rawData) {
            if (!rawData.hasOwnProperty(i)) continue;

            if (rawData[i] === undefined || rawData[i] === null) {
                flattenKeys[i] = '-||-';

                continue;
            }

            if ((typeof rawData[i]) === 'object') {
                if (Array.isArray(rawData[i]) && !rawData[i].length) {
                    flattenKeys[i] = '[]';

                    continue;
                } else if (!Object.keys(rawData[i]).length) {
                    flattenKeys[i] = '{}';

                    continue;
                }

                if (rawData[i].seconds && rawData[i].nanoseconds) {
                    flattenKeys[i] = rawData[i].toDate
                        ? new Date(rawData[i].toDate()).toLocaleString()
                        : (new Timestamp(rawData[i].seconds, rawData[i].nanoseconds)).toDate().toLocaleString();

                    continue;
                } else if (rawData[i]._seconds && rawData[i]._nanoseconds) {
                    flattenKeys[i] = (new Timestamp(rawData[i]._seconds, rawData[i]._nanoseconds)).toDate().toLocaleString();

                    continue;
                }

                const flatData = flattenData(rawData[i]);

                for (const j in flatData) {
                    if (!flatData.hasOwnProperty(j)) continue;

                    flattenKeys[i + '.' + j] = flatData[j];
                }
            } else {
                flattenKeys[i] = rawData[i];
            }
        }

        return flattenKeys;
    };

    const stringifyData = (data: Record<string, any>) =>
        Object.fromEntries(
            Object.entries(data)
                .map(entry => (typeof entry[1] !== 'string') ? ([entry[0], String(entry[1])]) : entry)
        );

    return dataSet.map(data => stringifyData(flattenData(data)));
};
