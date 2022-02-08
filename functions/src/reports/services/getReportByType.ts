import { REPORTS } from '../../shared/enums/REPORTS';
import {
    getPayInsDataSet,
    getPayOutsDataSet,
    getCommonsSummaries,
    getUsersSummaries,
} from '../fetchers';

export const getReportByType = async (reportType: REPORTS): Promise<Array<Record<string, any>>> => {
    switch(reportType) {
        case REPORTS.PAYMENTS_IN:
            return await getPayInsDataSet();
        case REPORTS.PAYMENTS_OUT:
            return await getPayOutsDataSet();
        case REPORTS.COMMONS:
            return await getCommonsSummaries();
        case REPORTS.COMMONS:
            return await getUsersSummaries();
    }
};
