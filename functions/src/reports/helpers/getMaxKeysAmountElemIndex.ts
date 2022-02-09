export const getMaxKeysAmountElemIndex = (dataSet: Array<Record<string, any>>) =>
    dataSet.reduce(
        (result, item, index) =>
            {
                if(Object.keys(item).length > result.maxKeysAmount) {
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
