import json2csv from 'json2csv';
import { validate } from '../../util/validate';
import { getReportByTypeValidationSchema } from '../../shared/schemas/getReportByTypeValidationSchema';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
// import { getReportDataSetByType  } from '../services';

export const getReportByType = async (req, res, next) => {
    try {
        //add *user.roles.includes('trustee')* verification
        //'The report is successfully generated!'
        await validate(req.body, getReportByTypeValidationSchema);

        // const reportDataSet = await getReportDataSetByType(req.body);

        // const maxKeysAmountElemIndex = reportDataSet.reduce(
        //     (result, item, index) =>
        //         {
        //             if(Object.keys(item).length > result.maxKeysAmount) {
        //                 result.maxKeysAmount = Object.keys(item).length;
        //                 result.index = index;
        //             }
    
        //             return result;
        //         },
        //         {
        //             index: null,
        //             maxKeysAmount: 0,
        //         }
        // ).index;

        const testData = [
            {
                id: 'id_asd',
                name: 'asd',
                email: 'email_asd',
            },
            {
                id: 'id_das',
                name: 'das',
                email: 'email_das',
            }
        ];

        // data: reportDataSet,
        // fields: Object.keys(reportDataSet[maxKeysAmountElemIndex]),

        await json2csv(
            {
                data: testData,
                fields: Object.keys(testData[0]),
            },
            (err, csvData) => {
                if (err) throw err;

                const fileName = `${req.body.type}.csv`;

                res.header('Content-Type', 'text/csv');
                res.attachment(fileName);

                return res.status(STATUS_CODES.Ok).send(csvData);
            }
        );

        return next()
    } catch(error){
        logger.debug('An error occurred while executing the action', {
            error,
        });

        return next(error);
    }
};
