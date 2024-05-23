import { EVENT_TYPES } from "../../shared/enums";
import { ChatMessage, IEvent } from "../../shared/interfaces";
import ogs from "open-graph-scraper";
import { isString } from "lodash";
import { chatChannelDb } from "../db/chatChannel";
import { chatMessageDb } from "../db/chatMessage";
import { updateNewMessageChatChannelUserUniqueStatus } from "../business/newMessageChatChannelUserUniqueStatus";
import { richTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";
import { isDefined } from "../../util";

export const onChatMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.CHAT_MESSAGE_CREATED }
) => {
  const { objectId: chatMessageId } = event;
  if (isString(chatMessageId)) {
    const chatMessage = await chatMessageDb.get(chatMessageId, true);

    const chatChannel = await chatChannelDb.get(
      chatMessage.chatChannelId,
      true
    );

    const addLinkPreviewsPromise = addLinkPreviews(chatMessage);

    await Promise.all(
      chatChannel.participants.map(async (participant) => {
        if (participant !== chatMessage.ownerId) {
          await updateNewMessageChatChannelUserUniqueStatus(
            chatMessage,
            participant
          );
        }
      })
    );
    await addLinkPreviewsPromise;
  }
};

async function addLinkPreviews(message: ChatMessage) {
  if (message.linkPreviews !== undefined) return;
  let discussionMessageText: string = message.text ?? "";
  try {
    const parsedMessage = JSON.parse(message.text);
    if (Array.isArray(parsedMessage)) {
      discussionMessageText = richTextToPlainText(parsedMessage);
    }
  } catch {
    return;
  }

  const getUrls = (await import("get-urls")).default;
  const links = getUrls(discussionMessageText);
  if (links.size === 0) return;

  const linkPreviews = (
    await Promise.all(
      Array.from(links).map(async (url) => {
        try {
          const { result } = await ogs({ url });
          return {
            title: result.ogTitle,
            description: result.ogDescription,
            image: result.ogImage?.[0],
            url,
          };
        } catch {
          return undefined;
        }
      })
    )
  ).filter(isDefined);

  await chatMessageDb.update(
    {
      linkPreviews,
    },
    message.id
  );
}
