import sendgrid from "@sendgrid/mail";
import { logger } from "../../util/logger";
import { env } from "../../shared/configs";
import { getSecret } from "../../settings";
import {
  EmailTemplateDestination,
  IDynamicTemplateArgs,
  UserEmailNotificationPreference,
} from "../../shared/interfaces";
import { getEnumKeyByEnumValue } from "../../util/getEnumKeyByEnumValue";
import {
  EMAIL_TEMPLATE_IDS,
  ENVIRONMENTS,
  adminTemplates,
  importantInboxTemplates,
  inboxTemplates,
  paymentTemplates,
} from "../../shared/enums";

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

  const { dest, bcc, dynamicTemplateData, templateId } = dynamicTemplateArgs;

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

  let toEmails = getAllowedDestinationEmails(dest, templateId);
  let bccEmails = bcc ? getAllowedDestinationEmails(bcc, templateId) : [];

  if (toEmails.length === 0) {
    if (bccEmails.length === 1) {
      toEmails = bccEmails;
      bccEmails = [];
    } else {
      return;
    }
  }

  try {
    await sendgrid.send({
      to: toEmails,
      from,
      bcc: bccEmails,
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

function getAllowedDestinationEmails(
  dest: EmailTemplateDestination,
  templatedId: EMAIL_TEMPLATE_IDS
) {
  if (dest.type === "emails") {
    return dest.emails;
  }

  const emails: string[] = [];

  for (const user of dest.users) {
    if (!user.email) {
      continue;
    }

    const preference =
      user.emailNotificationPreference ??
      UserEmailNotificationPreference.Important;

    // Check if the user has disabled email notifications or if the email template is not allowed based on their preference
    if (
      preference === UserEmailNotificationPreference.None ||
      (preference === UserEmailNotificationPreference.AllInbox &&
        !inboxTemplates.includes(templatedId)) ||
      (preference === UserEmailNotificationPreference.Important &&
        !importantInboxTemplates.includes(templatedId))
    ) {
      // If the email template is not a payment or admin template, skip to the next user
      if (
        !paymentTemplates.includes(templatedId) &&
        !adminTemplates.includes(templatedId)
      ) {
        continue;
      }
    }

    // If the user has not disabled email notifications or the email template is allowed based on their preference, add their email to the list
    emails.push(user.email);
  }

  return emails;
}
