import fs from 'fs';
import path from 'path';
import os from 'os';
import JSZip from 'jszip'

import { USER_ROLES } from '../../shared/enums/USER_ROLES';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
import { REPORTS } from '../../shared/enums/REPORTS';
import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../util/errors';
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';

import { getReportByType } from '../business/getReportByType';
import { generateCsvBuffer } from '../utils/generateCsvBuffer';


export const getReportsArchive = async (req: Request, res: Response, next: NextFunction) => {
    try {

        if (
            process.env.NODE_ENV !== ENVIRONMENTS.LOCAL &&
            !req.user?.roles?.includes(USER_ROLES.TRUSTEE)
        ) throw new UnauthorizedError(req)

        const reportsDir = path.join(os.tmpdir(), 'reports');

        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir);

        const zip = new JSZip();

        await Promise.all(
            Object.values(REPORTS)
                .map(
                    async reportType => {
                        const reportDataSet = await getReportByType(reportType);

                        if (!reportDataSet || !reportDataSet.length) return;

                        const csvBuffer = generateCsvBuffer(reportDataSet)

                        zip.file(`${reportType}.csv`, csvBuffer)
                    }
                )
        );

        const zipped = await zip.generateAsync({ compression: 'DEFLATE', type: 'nodebuffer' })
        0
        res.header('Content-Type', 'application/zip');
        res.attachment('reports.zip');
        res.status(STATUS_CODES.Ok).send(zipped);

        return next()

    } catch (error) {
        logger.error('[getReportsArchive] An error occurred while executing the action', {
            error,
        });

        return next(error);
    }
};
