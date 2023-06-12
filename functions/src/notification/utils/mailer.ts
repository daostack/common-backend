import sendgrid from "@sendgrid/mail";
import { logger } from "../../util/logger";
import { env } from "../../shared/configs";
import { getSecret } from "../../settings";
import { IDynamicTemplateArgs } from "../../shared/interfaces";
import { getEnumKeyByEnumValue } from "../../util/getEnumKeyByEnumValue";
import { EMAIL_TEMPLATE_IDS, ENVIRONMENTS } from "../../shared/enums";

const globalDefaultStubs = {
  supportChatLink: `${env.endpoints.appDomain}/help`,
};

const getEnvFlag = () => {
  if (env.environment === ENVIRONMENTS.DEV) return "[Dev] ";
  if (env.environment === ENVIRONMENTS.STAGING) return "[Staging] ";
  if (env.environment === ENVIRONMENTS.TEST) return "[Test] ";
  if (env.environment === ENVIRONMENTS.LOCAL) return "[Local] ";
  return "";
};

const SENDGRID_APIKEY = "SENDGRID_APIKEY";

const setApiKey = async () => {
  const apiKey = await getSecret(SENDGRID_APIKEY);
  sendgrid.setApiKey(apiKey);
};

export const sendMailDynamicTemplate = async (
  dynamicTemplateArgs: IDynamicTemplateArgs
) => {
  if (env.environment === ENVIRONMENTS.LOCAL) {
    logger.info("Skipping email sending in local environment");
    return;
  }

  await setApiKey();

  const {
    dest,
    bcc = [],
    dynamicTemplateData,
    templateId,
  } = dynamicTemplateArgs;

  if (!dest) {
    logger.info("Couldnt send email to user without email defined", {
      dynamicTemplateArgs,
    });
    return;
  }

  const from = {
    email: env.mail.sender,
    name: "Common",
  };

  const templateName = getEnumKeyByEnumValue(EMAIL_TEMPLATE_IDS, templateId);

  if (!templateId)
    throw new Error("Attempt to send dynamic email without templatedId!");

  if (!templateName)
    throw {
      error: "Attempt to send dynamic email without known templateId!",
      dynamicTemplateArgs,
    };

  logger.notice(`Sending ${templateName} (${templateId}) to ${dest}`);

  try {
    await sendgrid.send({
      to: dest,
      from,
      bcc: bcc.filter((emailAddress) => emailAddress !== dest),
      templateId,
      dynamicTemplateData: {
        ...dynamicTemplateData,
        ...globalDefaultStubs,
        userEmail: dynamicTemplateArgs.from,
        env: getEnvFlag(),
      },
      trackingSettings: {
        subscriptionTracking: {
          enable: false,
        },
      },
    });

    logger.notice(
      `Successfully sent ${templateName} (${templateId}) to ${dest}`
    );
  } catch (e) {
    logger.error("An error occured sending email", e);
  }
};
