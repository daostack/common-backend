import sendgrid from '@sendgrid/mail';
import { env } from '../../shared/configs/env';
import { setApiKey } from '../email/mailer';
import { SendEmailPayload } from '../../shared/types/SendEmailPayload';
import { CommonError } from '../../util/errors/CommonError';

export const sendEmailToReceiver = async (payload: SendEmailPayload) => {
    try {
        await setApiKey();

        await sendgrid.send({
            to: payload.to,
            subject: payload.subject,
            text: payload.text,
            from: env.mail.sender,
        });

        logger.notice(`The email has successfully sent to ${payload.to}`);
    } catch (err) {
        logger.error('An error occured trying to send the email', err);

        throw new CommonError('The email hasn\'t sent', err);
    }
};
