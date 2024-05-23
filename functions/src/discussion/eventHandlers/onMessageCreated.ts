import OpenAI from "openai";
import ogs from "open-graph-scraper";
import { EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  DiscussionMessage,
  DiscussionMessageOwnerType,
  FeatureFlags,
  IEvent,
} from "../../shared/interfaces";
import { countDiscussionMessages } from "../business/discussionMessage/countDiscussionMessages";
import { setFollowForMessageUsers } from "../business/discussionMessage/setFollowForMessageUsers";
import { incrementFeedObjectCountForUsers } from "../../commons/business/incrementFeedObjectCountForUser";
import { discussionDb, discussionMessageDb } from "../db";
import { DbOperationType, isDefined, runManagerTransaction } from "../../util";
import { richTextToPlainText } from "../business/discussionMessage/utils/textExtractor";
import { getUserDisplayName } from "../../util/user";
import { userDb } from "../../users/db";
import { env } from "../../shared/configs";
import { commonsDb } from "../../commons/db/common";
import { v4 } from "uuid";
import { isFeatureEnabled } from "../../util/featureFlags";
import { getFeatureFlagsConfig } from "../../shared/collections";

export const onMessageCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.MESSAGE_CREATED }
) => {
  if (!event.objectId) return;
  const discussionMessage = await discussionMessageDb.getDiscussionMessage(
    event.objectId,
    false
  );
  if (!discussionMessage) return;
  let aiReplyPromise = createAiReply(discussionMessage);

  await discussionDb.updateDiscussion(discussionMessage.discussionId, {
    lastMessage: discussionMessage.createdAt,
  });

  await countDiscussionMessages(discussionMessage, +1);
  await setFollowForMessageUsers(discussionMessage);

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await incrementFeedObjectCountForUsers(discussionMessage.id, dbConfig);
  });

  await aiReplyPromise;
  await addLinkPreviews(discussionMessage);
};

async function addLinkPreviews(message: DiscussionMessage) {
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

  await discussionMessageDb.updateDiscussionMessage(message.id, {
    linkPreviews,
  });
}

async function createAiReply(message: DiscussionMessage) {
  if (
    message.ownerType === DiscussionMessageOwnerType.System ||
    message.ownerType === DiscussionMessageOwnerType.Bot
  )
    return;

  const userId = message.ownerId;

  let discussionMessageText: string = message.text ?? "";
  try {
    const parsedMessage = JSON.parse(message.text);
    if (Array.isArray(parsedMessage)) {
      discussionMessageText = richTextToPlainText(parsedMessage);
    }
  } catch {
    return;
  }
  // Match @ai or @aipro and save in variable (something like /(^|\s)@ai(\s)/)
  const aiMentionRegex = /(?:^|\s)(@ai|@aipro)\s/;
  const aiMentioned = discussionMessageText.match(aiMentionRegex)?.[1];
  if (!aiMentioned) return;

  const featureFlagsConfig = await getFeatureFlagsConfig();
  const feature =
    aiMentioned === "@aipro" ? FeatureFlags.AiBotPro : FeatureFlags.AiBot;
  const featureConfig = featureFlagsConfig?.features.find(
    (config) => config.feature === feature
  );
  if (!featureConfig || !isFeatureEnabled(featureConfig, userId)) {
    return;
  }

  const openai = new OpenAI({
    apiKey: env.openAi.apiKey,
  });
  const discussionId = message.discussionId;
  const commonId = message.commonId;

  // Create common title hierarchy
  const common = await commonsDb.get(commonId, true);
  const parentCommons: Common[] = [];
  let currentCommon = common;
  while (currentCommon.directParent?.commonId) {
    const parentCommon = await commonsDb.get(
      currentCommon.directParent.commonId,
      true
    );
    parentCommons.push(parentCommon);
    currentCommon = parentCommon;
  }

  const user = await userDb.get(userId, true);
  const discussion = await discussionDb.getDiscussion(discussionId, true);
  const triggerMessageAuthor = getUserDisplayName(user);
  const chatTopic = discussion.title;
  const spaceHierarchy = parentCommons
    .reverse()
    .map((common) => common.name)
    .join(" > ");

  const prompt = `As an AI chat assistant, address with a concise answer, aiming for a similar length to previous messages in the chat the query made by [${triggerMessageAuthor}] "${discussionMessageText}". Given the discussion's context in a chat about [${chatTopic}], situated within the space hierarchy "${spaceHierarchy}", utilize the full conversation history for crafting a relevant and engaging response.`;

  const messages = await discussionMessageDb.getDiscussionMessages(
    discussionId,
    50
  );

  const chatHistory = (
    await Promise.all(
      messages.map(async (message) => {
        if (message.ownerType === DiscussionMessageOwnerType.System) {
          return undefined;
        }
        const author = await userDb.get(message.ownerId, true);

        let discussionMessageText: string = message.text ?? "";

        try {
          const parsedMessage = JSON.parse(message.text);

          if (Array.isArray(parsedMessage)) {
            discussionMessageText = richTextToPlainText(parsedMessage);
          }
        } catch (e) {
          return undefined;
        }

        return {
          role: "user" as const,
          content: `${getUserDisplayName(author)}: ${discussionMessageText}`,
        };
      })
    )
  ).filter(isDefined);

  const chatCompletion = await openai.chat.completions.create({
    model: aiMentioned === "@aipro" ? "gpt-4-turbo" : "gpt-3.5-turbo",
    messages: [
      ...chatHistory,
      { role: "assistant", content: prompt }, // Using the constructed prompt as the assistant's input
    ],
    temperature: 0.6, // Slightly creative but mostly sticking to the facts
  });

  const response = [
    {
      type: "paragraph",
      children: [{ text: chatCompletion.choices[0].message.content }],
    },
  ];

  await discussionMessageDb.addDiscussionMessage({
    id: v4(),
    commonId: message.commonId,
    discussionId: message.discussionId,
    ownerName: "AI",
    ownerAvatar: "",
    ownerType: DiscussionMessageOwnerType.Bot,
    ownerId: "ai",
    text: JSON.stringify(response),
    mentions: [],
    hasUncheckedItems: false,
    parentId: message.id,
  });
}
