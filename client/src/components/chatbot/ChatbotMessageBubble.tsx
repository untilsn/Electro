import { Fragment } from "react";
import { Sparkle, WarningCircle } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import type { ChatbotMessage, ChatbotProduct } from "@/types/chatbot";
import { parseChatbotContent, splitBold } from "@/utils/chatbotFormat";

import ChatbotProductCard from "./ChatbotProductCard";

function InlineText({ text }: { text: string }) {
  return (
    <>
      {splitBold(text).map((part, index) =>
        part.bold ? (
          <strong key={index}>{part.text}</strong>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

interface ChatbotMessageBubbleProps {
  message: ChatbotMessage;
  products: Record<string, ChatbotProduct>;
}

/** Tin của khách: bong bóng bên phải. Tin của trợ lý: avatar + chữ + thẻ sản phẩm được nhắc tới */
export default function ChatbotMessageBubble({ message, products }: ChatbotMessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground">
          {message.content}
        </p>
      </div>
    );
  }

  const blocks = parseChatbotContent(message.content);

  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-800 text-primary"
      >
        <Sparkle className="size-4" weight="fill" />
      </span>

      <div
        className={cn(
          "max-w-[88%] min-w-0 space-y-2 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm break-words text-gray-800",
          message.isError ? "bg-danger-light" : "bg-gray-200",
        )}
      >
        {message.isError && (
          <WarningCircle className="size-4 text-danger" weight="fill" aria-label="Lỗi" />
        )}

        {blocks.map((block, index) => {
          if (block.type === "paragraph") {
            return (
              <p key={index}>
                <InlineText text={block.text} />
              </p>
            );
          }

          if (block.type === "list") {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List
                key={index}
                className={cn("space-y-1 pl-5", block.ordered ? "list-decimal" : "list-disc")}
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <InlineText text={item} />
                  </li>
                ))}
              </List>
            );
          }

          const product = products[block.slug];
          return product ? <ChatbotProductCard key={index} product={product} /> : null;
        })}
      </div>
    </div>
  );
}
