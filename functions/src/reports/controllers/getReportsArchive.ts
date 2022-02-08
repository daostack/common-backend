import json2csv from 'json2csv';
import fs from 'fs';
import path from 'path';
import zipdir from 'zip-dir';

import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
import { REPORTS } from '../../shared/enums/REPORTS';
import { getReportByType  } from '../services';
import { getMaxKeysAmountElemIndex } from '../helpers';

export const getReportsArchive = async (req, res, next) => {
    try {
        const reportsDir = path.join(__dirname, '..', 'generated_reports');

        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir);

        await Promise.all(
            Object.values(REPORTS)
                .map(
                    async reportType => {
                        const reportDataSet = await getReportByType(reportType);

                        const csvBuffer = json2csv.parse(
                            reportDataSet,
                            {
                                fields: Object.keys(reportDataSet[getMaxKeysAmountElemIndex(reportDataSet)]) 
                            }
                        );

                        await fs.writeFile(path.join(reportsDir, `${reportType}.csv`), csvBuffer, (err) => {
                            if(err) throw err;
                        });
                    }
                )
        );

        //add *user.roles.includes('trustee')* verification
        //'The report is successfully generated!'

        const buffer = await zipdir(reportsDir);

        res.header('Content-Type', 'application/zip');
        res.attachment('reports.zip');

        res.status(STATUS_CODES.Ok).send(buffer);

        return next()
    } catch(error){
        logger.debug('[getReportsArchive controller] An error occurred while executing the action', {
            error,
        });

        return next(error);
    }
};
