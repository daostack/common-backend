import * as json2csv from 'json2csv';

export const getMaxKeysAmountElemIndex = (dataSet: Array<Record<string, any>>) =>
    dataSet.reduce(
        (result, item, index) => {
            if (Object.keys(item).length > result.maxKeysAmount) {
                result.maxKeysAmount = Object.keys(item).length;
                result.index = index;
            }

            return result;
        },
        {
            index: null,
            maxKeysAmount: 0,
        }
    ).index;

export const generateCsvBuffer = (dataSet: Record<string, unknown>[]) => json2csv.parse(
    dataSet,
    {
        fields: Object.keys(dataSet[getMaxKeysAmountElemIndex(dataSet)])
    }
)