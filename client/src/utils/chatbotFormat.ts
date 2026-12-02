/**
 * Hiển thị câu trả lời của chatbot mà KHÔNG dùng dangerouslySetInnerHTML:
 * chỉ hiểu một phần nhỏ markdown (đoạn, danh sách, **in đậm**) và dòng [[product:slug]] (thẻ sản phẩm).
 */
export type ChatbotBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "product"; slug: string };

const PRODUCT_MARKER = /\[\[product:([a-z0-9-]+)\]\]/gi;
/** Dấu hiệu [[product:... mới gõ dở khi đang stream -> ẩn đi cho khỏi nhấp nháy chữ lạ */
const INCOMPLETE_MARKER = /\[\[[^\]]*$/;
const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;

export const parseChatbotContent = (content: string): ChatbotBlock[] => {
  const blocks: ChatbotBlock[] = [];
  const lines = content.replace(INCOMPLETE_MARKER, "").split("\n");

  const pushListItem = (ordered: boolean, text: string) => {
    const last = blocks.at(-1);
    if (last?.type === "list" && last.ordered === ordered) last.items.push(text);
    else blocks.push({ type: "list", ordered, items: [text] });
  };

  for (const rawLine of lines) {
    const slugs = [...rawLine.matchAll(PRODUCT_MARKER)].map((match) => match[1].toLowerCase());
    const line = rawLine
      .replace(PRODUCT_MARKER, "")
      .replace(/^#{1,6}\s+/, "")
      .trimEnd();

    const bullet = BULLET.exec(line);
    const numbered = bullet ? null : NUMBERED.exec(line);

    if (bullet) pushListItem(false, bullet[1]);
    else if (numbered) pushListItem(true, numbered[1]);
    else if (line.trim()) blocks.push({ type: "paragraph", text: line.trim() });

    for (const slug of slugs) blocks.push({ type: "product", slug });
  }

  return blocks;
};

/** "a **b** c" -> [{a}, {b, bold}, {c}] */
export const splitBold = (text: string): { text: string; bold: boolean }[] =>
  text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) => ({ text: part, bold: index % 2 === 1 }))
    .filter((part) => part.text);
