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

export const sendMail = async (
  dest: string,
  subject: string,
  message: string,
  from = env.mail.sender,
  bcc = null
): Promise<void> => {
  // @question Moore, why are we awaiting this on every single mail we send?
  await setApiKey();

  await sendgrid.send({
    to: dest,
    from,
    bcc,
    subject,
    text: message,
    html: message
  });
};

export const sendMailDynamicTemplate = async (
  dynamicTemplateArgs: IDynamicTemplateArgs
) => {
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

  console.log(`Sending ${templateName} (${templateId}) to ${dest}`);

  try {
    await sendgrid.send({
      to: dest,
      from,
      bcc,
      templateId,
      dynamicTemplateData: { ...dynamicTemplateData, ...globalDefaultStubs }
    });

    console.log(`Successfully sent ${templateName} (${templateId}) to ${dest}`);
  } catch (e) {
    console.error('An error occured sending email', e);
  }
};
