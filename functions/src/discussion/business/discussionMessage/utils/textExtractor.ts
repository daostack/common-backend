export interface RichTextChild {
  type?: string;
  text?: string;
  bold?: boolean;
  url?: string;
  userId?: string;
  emoji?: string;
  children?: RichTextChild[];
  displayName?: string;
}

export interface RichText {
  type?: string;
  children?: RichTextChild[];
}

const extractText = (children: RichTextChild[]): string => {
  let result = "";
  children.forEach((child, index) => {
    if (child.type === "paragraph") {
      if (child.children) {
        result += extractText(child.children);
      }
    } else if (child.type === "mention") {
      result += "@" + child.displayName + " ";
    } else if (child.type === "emoji") {
      result += child.emoji;
    } else if (child.text !== undefined) {
      result += child.text;
    }
    if (child.children) {
      result += extractText(child.children);
    }

    if (index === children.length - 1) {
      result += " ";
    }
  });
  return result;
};

export const richTextToPlainText = (richText: RichText[]): string => {
  let result = "";
  for (const item of richText) {
    if (item.children) result += extractText(item.children);
  }
  return result.trim();
};
