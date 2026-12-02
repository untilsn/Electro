import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  CodeBlock,
  ImageSquare,
  LinkBreak,
  LinkSimple,
  ListBullets,
  ListNumbers,
  Minus,
  Quotes,
  TextB,
  TextHThree,
  TextHTwo,
  TextItalic,
  TextStrikethrough,
  TextUnderline,
} from "@phosphor-icons/react";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import "./rich-text.css";

interface RichTextEditorProps {
  /** HTML hiện tại (rỗng = chưa có nội dung) */
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
}

type UrlMode = "link" | "image";

const toolbarButtonClass = (active: boolean) =>
  cn("size-8 rounded-lg", active && "bg-primary/15 text-primary hover:bg-primary/20");

function ToolbarButton({
  label,
  active = false,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()} // giữ vùng chọn trong editor
      onClick={onClick}
      className={toolbarButtonClass(active)}
    >
      {children}
    </Button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />;

/** Chỉ nhận đường dẫn http(s) (và mailto/tel cho liên kết) – khớp danh sách scheme mà server cho phép */
const normalizeUrl = (raw: string, mode: UrlMode): string | null => {
  const text = raw.trim();
  if (!text) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(candidate);
    const allowed = mode === "link" ? ["http:", "https:", "mailto:", "tel:"] : ["http:", "https:"];
    return allowed.includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
};

function Toolbar({ editor, disabled }: { editor: Editor; disabled?: boolean }) {
  const [urlMode, setUrlMode] = useState<UrlMode | null>(null);
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const openUrlBar = (mode: UrlMode) => {
    setUrl(
      mode === "link" ? ((editor.getAttributes("link").href as string | undefined) ?? "") : "",
    );
    setUrlError(false);
    setUrlMode(mode);
  };

  const closeUrlBar = () => {
    setUrlMode(null);
    editor.chain().focus().run();
  };

  const applyUrl = () => {
    if (!urlMode) return;
    const normalized = normalizeUrl(url, urlMode);
    if (!normalized) {
      setUrlError(true);
      return;
    }
    if (urlMode === "link") {
      editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
    } else {
      editor.chain().focus().setImage({ src: normalized }).run();
    }
    setUrlMode(null);
  };

  const run = (command: () => boolean) => () => void command();

  return (
    <div className="border-b border-border bg-muted/30">
      <div className="flex flex-wrap items-center gap-0.5 p-1.5">
        <ToolbarButton
          label="Đậm"
          active={state.bold}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleBold().run())}
        >
          <TextB weight="bold" />
        </ToolbarButton>
        <ToolbarButton
          label="Nghiêng"
          active={state.italic}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleItalic().run())}
        >
          <TextItalic />
        </ToolbarButton>
        <ToolbarButton
          label="Gạch chân"
          active={state.underline}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleUnderline().run())}
        >
          <TextUnderline />
        </ToolbarButton>
        <ToolbarButton
          label="Gạch ngang"
          active={state.strike}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleStrike().run())}
        >
          <TextStrikethrough />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          label="Tiêu đề lớn"
          active={state.h2}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleHeading({ level: 2 }).run())}
        >
          <TextHTwo />
        </ToolbarButton>
        <ToolbarButton
          label="Tiêu đề nhỏ"
          active={state.h3}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleHeading({ level: 3 }).run())}
        >
          <TextHThree />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          label="Danh sách chấm"
          active={state.bulletList}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleBulletList().run())}
        >
          <ListBullets />
        </ToolbarButton>
        <ToolbarButton
          label="Danh sách số"
          active={state.orderedList}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleOrderedList().run())}
        >
          <ListNumbers />
        </ToolbarButton>
        <ToolbarButton
          label="Trích dẫn"
          active={state.blockquote}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleBlockquote().run())}
        >
          <Quotes />
        </ToolbarButton>
        <ToolbarButton
          label="Khối mã"
          active={state.codeBlock}
          disabled={disabled}
          onClick={run(() => editor.chain().focus().toggleCodeBlock().run())}
        >
          <CodeBlock />
        </ToolbarButton>
        <ToolbarButton
          label="Đường kẻ ngang"
          disabled={disabled}
          onClick={run(() => editor.chain().focus().setHorizontalRule().run())}
        >
          <Minus />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          label="Chèn liên kết"
          active={state.link}
          disabled={disabled}
          onClick={() => openUrlBar("link")}
        >
          <LinkSimple />
        </ToolbarButton>
        {state.link && (
          <ToolbarButton
            label="Gỡ liên kết"
            disabled={disabled}
            onClick={run(() => editor.chain().focus().extendMarkRange("link").unsetLink().run())}
          >
            <LinkBreak />
          </ToolbarButton>
        )}
        <ToolbarButton
          label="Chèn ảnh từ đường dẫn"
          disabled={disabled}
          onClick={() => openUrlBar("image")}
        >
          <ImageSquare />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          label="Hoàn tác"
          disabled={disabled || !state.canUndo}
          onClick={run(() => editor.chain().focus().undo().run())}
        >
          <ArrowUUpLeft />
        </ToolbarButton>
        <ToolbarButton
          label="Làm lại"
          disabled={disabled || !state.canRedo}
          onClick={run(() => editor.chain().focus().redo().run())}
        >
          <ArrowUUpRight />
        </ToolbarButton>
      </div>

      {urlMode && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border p-2">
          <Input
            autoFocus
            value={url}
            aria-label={urlMode === "link" ? "Đường dẫn liên kết" : "Đường dẫn ảnh"}
            aria-invalid={urlError ? true : undefined}
            placeholder={urlMode === "link" ? "https://example.com" : "https://example.com/anh.jpg"}
            onChange={(event) => {
              setUrl(event.target.value);
              setUrlError(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyUrl();
              } else if (event.key === "Escape") {
                event.preventDefault();
                closeUrlBar();
              }
            }}
            className="h-9 min-w-56 flex-1"
          />
          <Button type="button" size="sm" onClick={applyUrl}>
            {urlMode === "link" ? "Áp dụng" : "Chèn ảnh"}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={closeUrlBar}>
            Hủy
          </Button>
          {urlError && (
            <p role="alert" className="w-full text-xs text-danger">
              {urlMode === "link"
                ? "Đường dẫn không hợp lệ (chỉ nhận http, https, mailto, tel)."
                : "Đường dẫn ảnh không hợp lệ (chỉ nhận http hoặc https)."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Trình soạn thảo nội dung bài viết (TipTap). Chỉ dùng các định dạng mà server giữ lại sau khi làm sạch HTML:
 * tiêu đề h2-h4, đậm/nghiêng/gạch chân/gạch ngang, danh sách, trích dẫn, khối mã, đường kẻ, liên kết, ảnh theo URL.
 */
export default function RichTextEditor({
  value,
  onChange,
  onBlur,
  placeholder = "Viết nội dung bài viết…",
  invalid,
  disabled,
  id,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true },
      }),
      Image.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editable: !disabled,
    editorProps: {
      attributes: { class: "rich-content", ...(id ? { id } : {}) },
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
    onBlur: () => onBlur?.(),
  });

  // Dữ liệu đổi từ bên ngoài (tải xong bài cần sửa, reset form): đưa vào editor mà không bắn lại onChange
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-transparent transition-all focus-within:ring-[3px]",
        invalid
          ? "border-danger focus-within:ring-danger/20"
          : "border-input focus-within:border-primary focus-within:ring-primary/25",
        disabled && "opacity-60",
      )}
    >
      {editor && <Toolbar editor={editor} disabled={disabled} />}
      <EditorContent editor={editor} />
    </div>
  );
}
