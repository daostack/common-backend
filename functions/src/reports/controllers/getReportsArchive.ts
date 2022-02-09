import json2csv from 'json2csv';
import fs from 'fs';
import path from 'path';
import zipdir from 'zip-dir';
import os from 'os';

import { USER_ROLES } from '../../shared/enums/USER_ROLES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
import { REPORTS } from '../../shared/enums/REPORTS';
import { getReportByType  } from '../services';
import { getMaxKeysAmountElemIndex } from '../helpers';

export const getReportsArchive = async (req, res, next) => {
    try {
        if(
            !req.user.roles
            || !req.user.roles.includes(USER_ROLES.TRUSTEE)
        ) res.status(STATUS_CODES.Forbidden).json({ message: 'Only *trustee* has a permission for the requested data.' });

        const reportsDir = path.join(os.tmpdir());

        if(!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir);

        await Promise.all(
            Object.values(REPORTS)
                .map(
                    async reportType => {
                        const reportDataSet = await getReportByType(reportType);

                        if(!reportDataSet || !reportDataSet.length) return;

                        const csvBuffer = json2csv.parse(
                            reportDataSet,
                            {
                                fields: Object.keys(reportDataSet[getMaxKeysAmountElemIndex(reportDataSet)]) 
                            }
                        );

                        fs.writeFileSync(path.join(reportsDir, `${reportType}.csv`), csvBuffer);
                    }
                )
        );

        const buffer = await zipdir(reportsDir);

        res.header('Content-Type', 'application/zip');
        res.attachment('reports.zip');

        res.status(STATUS_CODES.Ok).send(buffer);

        fs.readdirSync(reportsDir, { withFileTypes: true })
                    .forEach(
                        file =>
                            file.name.includes('.csv') && fs.unlinkSync(path.join(reportsDir, file.name))
                    );

        return next()
    } catch(error){
        logger.debug('[getReportsArchive controller] An error occurred while executing the action', {
            error,
        });

        return next(error);
    }
};
