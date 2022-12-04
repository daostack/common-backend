import { INotificationModel } from '../../shared/interfaces/INotificationModel';
import { notifyData } from '../notification';
import { sendMailDynamicTemplate } from '../email/mailer';

export const processNotification = async (notification: INotificationModel) => {
  const currNotifyObj = notifyData[notification.eventType];

  if (!currNotifyObj.data) {
    throw Error(`Not found data method for notification on event type "${notification.eventType}".`);
  }

  const eventNotifyData = await currNotifyObj.data(notification.eventObjectId);

  // handling email sending separately  from notifications because we don't want to send as many emails as userFilter.length
  if (currNotifyObj.email) {
    const emailTemplate = currNotifyObj.email(eventNotifyData);
    const emailTemplateArr = Array.isArray(emailTemplate) ? emailTemplate : [emailTemplate];
    emailTemplateArr.forEach(async (currEmailTemplate) => {
      const template = currEmailTemplate;
      await sendMailDynamicTemplate(template);
    });
  }
};
