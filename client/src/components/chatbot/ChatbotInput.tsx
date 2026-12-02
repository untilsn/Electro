import { useRef, useState, type KeyboardEvent, type SyntheticEvent } from "react";
import { PaperPlaneRight, Stop } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CHATBOT_INPUT_MAX_LENGTH } from "@/constants/chatbotConstant";

const MAX_HEIGHT_PX = 112;

interface ChatbotInputProps {
  onSend: (content: string) => void;
  onStop: () => void;
  /** Đang chờ AI trả lời: nút gửi đổi thành nút dừng */
  isLoading: boolean;
}

/** Ô nhập tin: Enter để gửi, Shift + Enter xuống dòng; khi AI đang trả lời thì có nút Dừng */
export default function ChatbotInput({ onSend, onStop, isLoading }: ChatbotInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT_PX)}px`;
  };

  const submit = () => {
    const content = value.trim();
    if (!content || isLoading) return;

    onSend(content);
    setValue("");
    requestAnimationFrame(resize);
    textareaRef.current?.focus();
  };

  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing: đang gõ dấu tiếng Việt (Telex/VNI) – Enter lúc này là chốt chữ, không phải gửi
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-t border-border bg-white p-3"
    >
      <Textarea
        ref={textareaRef}
        rows={1}
        value={value}
        maxLength={CHATBOT_INPUT_MAX_LENGTH}
        placeholder="Hỏi về sản phẩm, giá, khuyến mãi..."
        aria-label="Câu hỏi cho trợ lý AI"
        onChange={(event) => {
          setValue(event.target.value);
          resize();
        }}
        onKeyDown={handleKeyDown}
        className="max-h-28 min-h-10 resize-none py-2.5 text-sm md:text-sm"
      />

      {isLoading ? (
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="size-10 shrink-0"
          onClick={onStop}
          aria-label="Dừng trả lời"
        >
          <Stop className="size-5" weight="fill" aria-hidden="true" />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon"
          className="size-10 shrink-0"
          disabled={value.trim().length === 0}
          aria-label="Gửi câu hỏi"
        >
          <PaperPlaneRight className="size-5" weight="fill" aria-hidden="true" />
        </Button>
      )}
    </form>
  );
}
