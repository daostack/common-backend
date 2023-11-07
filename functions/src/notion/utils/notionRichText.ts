// eslint-disable-next-line import/no-internal-modules
import type { RichTextItemResponse } from "@notionhq/client/build/src/api-endpoints";

export function richTextToPlainText(richText: Array<RichTextItemResponse>) {
  return richText.reduce((acc, item) => {
    return acc + item.plain_text;
  }, "");
}
