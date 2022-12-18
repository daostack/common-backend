import sendgrid from '@sendgrid/mail';

import { env } from '../../shared/configs/env';
import { getSecret } from '../../settings';
import { IDynamicTemplateArgs } from '../../shared/interfaces/ISendTemplatedEmailData';
import { SEND_EMAIL_PHASE } from '../../shared/enums/SEND_EMAIL_PHASE';


const globalDefaultStubs = {
  supportChatLink: `${env.endpoints.appDomain}/help`
};

const SENDGRID_APIKEY = 'SENDGRID_APIKEY';

const setApiKey = async () => {
  const apiKey = await getSecret(SENDGRID_APIKEY);
  sendgrid.setApiKey(apiKey);
};

export const sendMailDynamicTemplate = async (
  dynamicTemplateArgs: IDynamicTemplateArgs
) => {

  if (dynamicTemplateArgs.cbFunction) {
    dynamicTemplateArgs.cbFunction(SEND_EMAIL_PHASE.BEGIN, dynamicTemplateArgs)
  }

  await setApiKey();

  const {
    dest,
    bcc = [],
    dynamicTemplateData,
    templateId,
    templateName
  } = dynamicTemplateArgs;

  if (!dest) {
    logger.info('Couldnt send email to user without email defined', { dynamicTemplateArgs })
    return
  }

  const from = env.mail.sender

  if (!templateId)
    throw new Error('Attempt to send dynamic email without templatedId!');
  logger.notice(`Sending ${templateName} (${templateId}) to ${dest}`);

  try {
    await sendgrid.send({
      to: dest,
      from,
      bcc: bcc.filter(emailAddress => emailAddress !== dest),
      templateId,
      dynamicTemplateData: { ...dynamicTemplateData, ...globalDefaultStubs, userEmail: dynamicTemplateArgs.from },
      trackingSettings: {
        subscriptionTracking: {
          enable: false
        }
      }
    });

    if (dynamicTemplateArgs.cbFunction) {
      dynamicTemplateArgs.cbFunction(SEND_EMAIL_PHASE.SUCCESS, dynamicTemplateArgs)
    }

    logger.notice(`Successfully sent ${templateName} (${templateId}) to ${dest}`);

  } catch (e) {
    if (dynamicTemplateArgs.cbFunction) {
      dynamicTemplateArgs.cbFunction(SEND_EMAIL_PHASE.FAILURE, dynamicTemplateArgs)
    }
    logger.error('An error occured sending email', e);
  }
};
