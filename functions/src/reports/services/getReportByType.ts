import { REPORTS } from '../../shared/enums/REPORTS';
import {
    getPayInsDataSet,
    // getPayOutsDataSet,
    getCommonsSummaries,
    getUsersSummaries,
} from '../fetchers';
import { convertDataSetToCsvFormat } from '../helpers';

export const getReportByType = async (reportType: REPORTS): Promise<Array<Record<string, any>>> => {
    let reportDataSet: Array<Record<string, any>>;

    switch (reportType) {
        case REPORTS.PAYMENTS_IN:
            reportDataSet = await getPayInsDataSet();
            break;
        // case REPORTS.PAYMENTS_OUT:
        //     reportDataSet = await getPayOutsDataSet();
        //     break;
        case REPORTS.COMMONS:
            reportDataSet = await getCommonsSummaries();
            break;
        case REPORTS.USERS:
            reportDataSet = await getUsersSummaries();
            break;
    }

    return convertDataSetToCsvFormat(reportDataSet);
};
