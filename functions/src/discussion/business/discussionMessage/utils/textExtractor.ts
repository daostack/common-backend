interface RichTextChild {
    type: string;
    text?: string;
    children?: RichTextChild[];
    displayName?: string;
}

interface RichText {
    type: string;
    children: RichTextChild[];
}

const extractText = (children: RichTextChild[]): string => {
    let result = "";
    for (const child of children) {
        if (child.type === 'paragraph') {
            if (child.children) {
                result += extractText(child.children);
            }
            result += '\n';
        } else if (child.type === 'mention') {
            result += "@" + child.displayName + " ";
        } else if (child.text !== undefined) {
            result += child.text;
        }
        if (child.children) {
            result += extractText(child.children);
        }
    }
    return result;
}

export const richTextToPlainText = (richText: RichText[]): string => {
    let result = "";
    for (const item of richText) {
        result += extractText(item.children);
    }
    return result.trim();
}
