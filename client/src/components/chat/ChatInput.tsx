import { useRef, useState, type KeyboardEvent, type SyntheticEvent } from "react";
import { PaperPlaneRight } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MESSAGE_MAX_LENGTH } from "@/constants/chatConstant";

const MAX_HEIGHT_PX = 112;

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

/** Ô nhập tin: Enter để gửi, Shift + Enter xuống dòng */
export default function ChatInput({ onSend, disabled = false }: ChatInputProps) {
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
    if (!content || disabled) return;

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
    <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-border bg-white p-3">
      <Textarea
        ref={textareaRef}
        rows={1}
        value={value}
        maxLength={MESSAGE_MAX_LENGTH}
        disabled={disabled}
        placeholder="Nhập tin nhắn..."
        aria-label="Nội dung tin nhắn"
        onChange={(event) => {
          setValue(event.target.value);
          resize();
        }}
        onKeyDown={handleKeyDown}
        className="max-h-28 min-h-10 resize-none py-2.5 text-sm md:text-sm"
      />
      <Button
        type="submit"
        size="icon"
        className="size-10 shrink-0"
        disabled={disabled || value.trim().length === 0}
        aria-label="Gửi tin nhắn"
      >
        <PaperPlaneRight className="size-5" weight="fill" aria-hidden="true" />
      </Button>
    </form>
  );
}
