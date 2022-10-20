import { REPORTS } from '../../shared/enums/REPORTS';

import { getPayInsDataSet } from './getPayInsDataSet';
import { getPayOutsDataSet } from './getPayOutsDataSet';
import { getCommonsSummaries } from './getCommonsSummaries';
import { getUsersSummaries } from './getUsersSummaries';

import { convertDataSetToCsvFormat } from '../utils/convertDataSetToCsvFormat';

export const getReportByType = async (reportType: REPORTS) => {
    let reportDataSet: Array<Record<string, any>>;

    switch (reportType) {
        case REPORTS.PAYMENTS_IN:
            reportDataSet = await getPayInsDataSet();
            break;
        case REPORTS.PAYMENTS_OUT:
            reportDataSet = await getPayOutsDataSet();
            break;
        case REPORTS.COMMONS:
            reportDataSet = await getCommonsSummaries();
            break;
        case REPORTS.USERS:
            reportDataSet = await getUsersSummaries();
            break;
    }

    return convertDataSetToCsvFormat(reportDataSet);
};
