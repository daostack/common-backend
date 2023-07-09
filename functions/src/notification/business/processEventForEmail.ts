import { Notification } from "../../shared/interfaces";
import { eventToEmailDefinitions } from "./eventToEmailDefinitions";
import { sendMailDynamicTemplate } from "../utils/mailer";

export const processEventForEmail = async (notification: Notification) => {
  const definition = eventToEmailDefinitions[notification.eventType];

  if (!definition?.data) {
    throw Error(
      `Not found data method for notification on event type "${notification.eventType}".`
    );
  }

  const emailData = await definition.data(notification.id);

  // handling email sending separately  from notifications because we don't want to send as many emails as userFilter.length
  if (definition.email) {
    const emailTemplate = await definition.email(emailData);
    await Promise.all(
      emailTemplate.map(async (currEmailTemplate) => {
        const template = currEmailTemplate;
        await sendMailDynamicTemplate(template);
      })
    );
  }
};
