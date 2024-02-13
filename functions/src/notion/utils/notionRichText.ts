import type {
  RichTextItemResponse,
  CreateCommentParameters,
  // eslint-disable-next-line import/no-internal-modules
} from "@notionhq/client/build/src/api-endpoints";
import {
  RichText as CommonRichText,
  RichTextChild as CommonRichTextChild,
  richTextToPlainText as commonRichTextToPlainText,
} from "../../discussion/business/discussionMessage/utils/textExtractor";

export function richTextToPlainText(richText: Array<RichTextItemResponse>) {
  return richText.reduce((acc, item) => {
    return acc + item.plain_text;
  }, "");
}

export function richTextToCommonRichText(
  richText: Array<RichTextItemResponse>
): CommonRichText[] {
  return richText.reduce((acc, item) => {
    let currentNode: CommonRichText;
    if (acc.length > 0) {
      currentNode = acc[acc.length - 1];
    } else {
      currentNode = { children: [] };
      acc.push(currentNode);
    }

    currentNode.children = currentNode.children || [];

    const textEndsInLineBreak = item.plain_text.endsWith("\n");
    let textContent = item.plain_text;
    if (textEndsInLineBreak) {
      textContent = textContent.slice(0, -1);
    }

    if (item.type === "text") {
      if (item.text.link) {
        let url = item.text.link.url.startsWith("/")
          ? `https://www.notion.so${item.text.link.url}`
          : item.text.link.url;
        currentNode.children.push({
          type: "link",
          url,
          children: [
            {
              type: "text",
              text: textContent,
              ...(item.annotations.bold && { bold: true }),
            },
          ],
        });
      } else {
        currentNode.children.push({
          type: "text",
          text: textContent,
          ...(item.annotations.bold && { bold: true }),
        });
      }
    } else {
      currentNode.children.push({
        type: "text",
        text: textContent,
        ...(item.annotations.bold && { bold: true }),
      });
    }

    if (textEndsInLineBreak) {
      acc.push({ children: [] });
    }

    return acc;
  }, [] as CommonRichText[]);
}

export type RichTextItemRequest = CreateCommentParameters["rich_text"];

export function commonRichTextToRichText(
  richText: CommonRichTextChild[]
): RichTextItemRequest {
  return commonRichTextToRichTextHelper(richText, []);
}

function commonRichTextToRichTextHelper(
  richTextChilds: CommonRichTextChild[],
  acc: RichTextItemRequest,
  parent?: { node: CommonRichTextChild; level: number; last: boolean }
): RichTextItemRequest {
  richTextChilds.forEach((richText, i) => {
    const isLast = i === richTextChilds.length - 1;
    const shouldAddLineBreak =
      (!parent || (parent.level === 1 && !parent?.last)) && isLast;
    if (parent?.node.type === "link") {
      let textContent = richText.text || "";
      if (shouldAddLineBreak) {
        textContent = `${textContent}\n`;
      }
      acc.push({
        type: "text",
        text: {
          content: textContent,
          link: parent.node.url ? { url: parent.node.url } : null,
        },
      });
    } else if (richText.type === "text") {
      let textContent = richText.text || "";
      if (shouldAddLineBreak) {
        textContent = `${textContent}\n`;
      }
      if (richText.bold) {
        acc.push({
          type: "text",
          text: { content: textContent },
          annotations: { bold: true },
        });
      } else {
        acc.push({
          type: "text",
          text: { content: textContent },
        });
      }
    } else if (richText.type && richText.type !== "link") {
      let textContent = commonRichTextToPlainText([richText]);
      if (shouldAddLineBreak) {
        textContent = `${textContent}\n`;
      }
      acc.push({
        type: "text",
        text: { content: textContent },
      });
    }

    if (richText.children) {
      commonRichTextToRichTextHelper(richText.children, acc, {
        node: richText,
        level: parent ? parent.level + 1 : 1,
        last: isLast,
      });
    }
  });

  return acc;
}
// [
//   { children: [{ type: "text", text: "Line 1\\nLine 2\\nLine 3\\n" }] },
//   {
//     children: [
//       {
//         type: "link",
//         url: "https://common.io/inbox",
//         children: [{ type: "text", text: "https://common.io/inbox" }],
//       },
//       { type: "text", text: " \\n\\nLine 4 " },
//       { type: "text", text: "Bold", bold: true },
//     ],
//   },
// ];
