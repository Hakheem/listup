"use client";

import React, { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Describe what makes your business stand out...",
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "min-h-[140px] w-full px-4 py-3 text-[13.5px] leading-relaxed text-[#0f172a] focus:outline-none [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h2]:text-base [&_h2]:font-bold [&_h2]:my-1.5 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:my-1 [&_blockquote]:border-l-2 [&_blockquote]:border-[#00449e] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      onChange(ed.isEmpty ? "" : html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value !== current && !editor.isFocused) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="min-h-[180px] rounded-xl border border-[#d6dfe8] bg-white p-4 text-[13px] text-slate-400">
        Loading editor...
      </div>
    );
  }

  const blockValue = editor.isActive("heading", { level: 2 })
    ? "h2"
    : editor.isActive("heading", { level: 3 })
    ? "h3"
    : "p";

  const btnClass = (active: boolean) =>
    `rounded p-1.5 transition-colors cursor-pointer ${
      active
        ? "bg-[#ebf4ff] text-[#084b9a]"
        : "text-[#475569] hover:bg-[#f1f5f9]"
    }`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#d6dfe8] bg-white focus-within:border-[#00aeef] focus-within:ring-2 focus-within:ring-[#00aeef]/15">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#eef2f6] bg-[#fafbfd] px-2.5 py-1.5">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          aria-label="Undo"
          className="rounded p-1.5 text-[#475569] hover:bg-[#f1f5f9] disabled:opacity-40 cursor-pointer"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          aria-label="Redo"
          className="rounded p-1.5 text-[#475569] hover:bg-[#f1f5f9] disabled:opacity-40 cursor-pointer"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-[1px] bg-[#e2e8f0]" />

        <select
          value={blockValue}
          aria-label="Text style"
          onChange={(e) => {
            const val = e.target.value;
            if (val === "p") editor.chain().focus().setParagraph().run();
            if (val === "h2")
              editor.chain().focus().toggleHeading({ level: 2 }).run();
            if (val === "h3")
              editor.chain().focus().toggleHeading({ level: 3 }).run();
          }}
          className="h-7 rounded bg-[#f1f5f9] px-2 text-[12px] font-medium text-[#334155] focus:outline-none cursor-pointer"
        >
          <option value="p">Paragraph</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>

        <span className="mx-1 h-4 w-[1px] bg-[#e2e8f0]" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-label="Bold"
          className={btnClass(editor.isActive("bold"))}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Italic"
          className={btnClass(editor.isActive("italic"))}
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          aria-label="Underline"
          className={btnClass(editor.isActive("underline"))}
        >
          <UnderlineIcon className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          aria-label="Strikethrough"
          className={btnClass(editor.isActive("strike"))}
        >
          <Strikethrough className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-[1px] bg-[#e2e8f0]" />

        {(
          [
            ["left", AlignLeft],
            ["center", AlignCenter],
            ["right", AlignRight],
            ["justify", AlignJustify],
          ] as const
        ).map(([align, Icon]) => (
          <button
            key={align}
            type="button"
            onClick={() => editor.chain().focus().setTextAlign(align).run()}
            aria-label={`Align ${align}`}
            className={btnClass(editor.isActive({ textAlign: align }))}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}

        <span className="mx-1 h-4 w-[1px] bg-[#e2e8f0]" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
          className={btnClass(editor.isActive("bulletList"))}
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Numbered list"
          className={btnClass(editor.isActive("orderedList"))}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          aria-label="Quote"
          className={btnClass(editor.isActive("blockquote"))}
        >
          <Quote className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editor Area */}
      <EditorContent editor={editor} />
    </div>
  );
}
