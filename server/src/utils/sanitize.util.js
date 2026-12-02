import sanitizeHtml from "sanitize-html";

/**
 * Làm sạch HTML từ trình soạn thảo trước khi lưu: bỏ <script>, onclick=..., iframe...
 * Chỉ giữ các thẻ định dạng bài viết thông thường; link ngoài luôn mở tab mới.
 */
const OPTIONS = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "p", "br", "hr", "strong", "b", "em", "i", "u", "s",
    "blockquote", "ul", "ol", "li", "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td", "pre", "code", "span", "div",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      target: "_blank",
      rel: "noopener noreferrer",
    }),
  },
};

export const sanitizeContent = (html) => sanitizeHtml(String(html ?? ""), OPTIONS);
