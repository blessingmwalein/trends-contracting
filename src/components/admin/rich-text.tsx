"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isSafeHref } from "@/lib/validation";

export function RichText({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: { openOnClick: false }, heading: { levels: [2, 3] }, codeBlock: false, code: false })],
    content: value,
    editorProps: { attributes: { class: "rich-text min-h-40 px-3 py-2 focus:outline-none", role: "textbox", "aria-label": label, "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold"),
      italic: editor?.isActive("italic"),
      h2: editor?.isActive("heading", { level: 2 }),
      h3: editor?.isActive("heading", { level: 3 }),
      bullets: editor?.isActive("bulletList"),
      numbers: editor?.isActive("orderedList"),
      quote: editor?.isActive("blockquote"),
      link: editor?.isActive("link"),
    }),
  });
  if (!editor) return <div className="min-h-52 rounded-md border border-input bg-background" />;

  const link = () => {
    const href = window.prompt("Link address (leave empty to remove)", editor.getAttributes("link").href ?? "https://");
    if (href === null) return;
    if (!href) editor.chain().focus().unsetLink().run();
    else if (isSafeHref(href)) editor.chain().focus().setLink({ href }).run();
  };
  const chain = () => editor.chain().focus();
  const tools = [
    ["Bold", Bold, () => chain().toggleBold().run(), active?.bold],
    ["Italic", Italic, () => chain().toggleItalic().run(), active?.italic],
    ["Heading", Heading2, () => chain().toggleHeading({ level: 2 }).run(), active?.h2],
    ["Subheading", Heading3, () => chain().toggleHeading({ level: 3 }).run(), active?.h3],
    ["Bulleted list", List, () => chain().toggleBulletList().run(), active?.bullets],
    ["Numbered list", ListOrdered, () => chain().toggleOrderedList().run(), active?.numbers],
    ["Quote", Quote, () => chain().toggleBlockquote().run(), active?.quote],
    ["Link", Link2, link, active?.link],
    ["Undo", Undo2, () => chain().undo().run(), false],
    ["Redo", Redo2, () => chain().redo().run(), false],
  ] as const;

  return (
    <div className="rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
      <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap gap-0.5 border-b border-border p-1">
        {tools.map(([name, Icon, run, on]) => (
          <Button key={name} type="button" variant={on ? "secondary" : "ghost"} size="icon" title={name} aria-pressed={!!on} onClick={run}>
            <Icon aria-hidden />
            <span className="sr-only">{name}</span>
          </Button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
