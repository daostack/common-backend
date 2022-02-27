import sendgrid from '@sendgrid/mail';

import { env } from '../../shared/configs/env';
import { getSecret } from '../../settings';
import { IDynamicTemplateArgs } from '../../shared/interfaces/ISendTemplatedEmailData';

const globalDefaultStubs = {
  supportChatLink: 'https://common.io/help'
};

const SENDGRID_APIKEY = 'SENDGRID_APIKEY';

const setApiKey = async () => {
  const apiKey = await getSecret(SENDGRID_APIKEY);
  sendgrid.setApiKey(apiKey);
};

export const sendMailDynamicTemplate = async (
  dynamicTemplateArgs: IDynamicTemplateArgs
) => {

  if ( dynamicTemplateArgs.cbFunction ) {
    dynamicTemplateArgs.cbFunction( 'try', dynamicTemplateArgs )
  }

  await setApiKey();

  const {
    dest,
    from = env.mail.sender,
    bcc = [],
    dynamicTemplateData,
    templateId,
    templateName
  } = dynamicTemplateArgs;

  if (!templateId)
    throw new Error('Attempt to send dynamic email without templatedId!');
    logger.notice(`Sending ${templateName} (${templateId}) to ${dest}`);

  try {
    await sendgrid.send({
      to: dest,
      from,
      bcc,
      templateId,
      dynamicTemplateData: { ...dynamicTemplateData, ...globalDefaultStubs }
    });

    if ( dynamicTemplateArgs.cbFunction ) {
      dynamicTemplateArgs.cbFunction( 'success', dynamicTemplateArgs )
    }

    logger.notice(`Successfully sent ${templateName} (${templateId}) to ${dest}`);

  } catch (e) {
    if ( dynamicTemplateArgs.cbFunction ) {
      dynamicTemplateArgs.cbFunction( 'fail', dynamicTemplateArgs )
    }
      logger.error('An error occured sending email', e);
  }
};
