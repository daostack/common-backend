import { IEvent } from "../../shared/interfaces";
import { eventToEmailDefinitions } from "./eventToEmailDefinitions";
import { sendMailDynamicTemplate } from "../utils/mailer";
import { isNil } from "lodash";

export const processEventForEmail = async (event: IEvent) => {
  const definition = eventToEmailDefinitions[event.type];

  if (isNil(definition)) {
    logger.notice(`Not found definition for event type "${event.type}".`);
    return false;
  }

  if (!definition?.data) {
    throw Error(
      `Not found data method for notification on event type "${event.type}".`
    );
  }
  if (isNil(event.objectId)) {
    throw Error(`Not found objectId for event type "${event.type}".`);
  }

  const emailData = await definition.data(event.objectId);

  // handling email sending separately  from notifications because we don't want to send as many emails as userFilter.length
  if (definition.email) {
    const emailTemplate = await definition.email(emailData);
    await Promise.all(
      emailTemplate.map(async (currEmailTemplate) => {
        const template = currEmailTemplate;
        await sendMailDynamicTemplate(template);
      })
    );
    return true;
  }

  return false;
};
