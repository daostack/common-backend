import { GetReportByTypePayload } from '../../shared/types/GetReportByTypePayload';
import { REPORTS } from '../../shared/enums/REPORTS';
import {
    getPayInsData,
    getPayOuts,
    getCommonsSummaries,
    getUsersSummaries,
} from '../fetchers';

export const getReportDataSetByType = async (payload: GetReportByTypePayload): Promise<Array<Record<string, any>>> => {
    switch(payload.type) {
        case REPORTS.PAYMENTS_IN:
            return await getPayInsData();
        case REPORTS.PAYMENTS_OUT:
            return await getPayOuts();
        case REPORTS.COMMONS:
            return await getCommonsSummaries();
        case REPORTS.COMMONS:
            return await getUsersSummaries();
    }
};
