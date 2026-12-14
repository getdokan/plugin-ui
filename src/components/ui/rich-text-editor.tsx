import * as React from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Quote,
  List,
  ListOrdered,
  AlignLeft,
  Link,
  Image,
  Undo,
  Redo,
  Sparkles,
  MoreVertical,
  ChevronDown,
} from "lucide-react";
import { __ } from "@wordpress/i18n";

import { cn } from "@/lib/utils";

// A native <select> picks up the host application's select styling — WordPress
// admin, for one, paints its own arrow at the right edge — which lands on top of
// the label when the control only reserves 8px of end padding. Suppress the host
// arrow (`appearance-none bg-none`), reserve space, and draw our own chevron so
// the toolbar looks identical wherever the editor is embedded.
function ToolbarSelect({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <span className="relative inline-flex items-center">
      <select
        className={cn(
          "appearance-none bg-none text-sm ps-2 pe-6 py-1 rounded border-0 bg-transparent hover:bg-muted cursor-pointer",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute end-1.5 size-3.5 opacity-60" />
    </span>
  );
}

interface RichTextEditorContentAction {
  show?: boolean;
  showContent?: boolean;
  title?: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

interface RichTextEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  variant?: "full" | "simple";
  contentAction?: RichTextEditorContentAction;
}

function RichTextEditor({
  value,
  defaultValue = "",
  onChange,
  placeholder = __("Start typing...", "plugin-ui"),
  className = "",
  variant = "full",
  contentAction,
}: RichTextEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = React.useState("14 px");
  const [fontFamily, setFontFamily] = React.useState("Sans Serif");
  const [textStyle, setTextStyle] = React.useState("Paragraph");

  // Sync the contentEditable DOM with the value/defaultValue prop.
  //
  // The contentEditable is intentionally NOT bound via dangerouslySetInnerHTML:
  // React would re-apply innerHTML on every keystroke-driven re-render and
  // collapse the selection to the start, so each typed character appears to
  // prepend (the "reversed / RTL" typing effect). Here we only write innerHTML
  // when the incoming content actually differs AND the editor is not focused,
  // so external/programmatic updates still land but active typing keeps its caret.
  React.useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const next = value ?? defaultValue ?? "";
    if (next === el.innerHTML) return;
    if (document.activeElement === el) return;
    el.innerHTML = next;
  }, [value, defaultValue]);

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    if (onChange && editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value.replace(" px", "");
    setFontSize(e.target.value);
    executeCommand("fontSize", "7");
    const fontElements = editorRef.current?.querySelectorAll("font[size='7']");
    fontElements?.forEach((element) => {
      element.removeAttribute("size");
      (element as HTMLElement).style.fontSize = size + "px";
    });
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFontFamily(e.target.value);
    const fontMap: { [key: string]: string } = {
      "Sans Serif": "ui-sans-serif, system-ui, sans-serif",
      Serif: "ui-serif, Georgia, serif",
      Monospace: "ui-monospace, monospace",
    };
    executeCommand(
      "fontName",
      fontMap[e.target.value] || fontMap["Sans Serif"],
    );
  };

  const handleTextStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTextStyle(e.target.value);
    const formatMap: { [key: string]: string } = {
      Paragraph: "p",
      "Heading 1": "h1",
      "Heading 2": "h2",
      "Heading 3": "h3",
    };
    executeCommand("formatBlock", formatMap[e.target.value] || "p");
  };

  const showContentAction = contentAction?.show ?? false;
  const showContentActionContent = contentAction?.showContent ?? false;
  const contentActionIcon = contentAction?.icon === undefined
    ? <Sparkles className="size-4 text-muted-foreground" />
    : contentAction.icon;

  return (
    <div
      className={cn(
        "w-full rounded-md border border-input bg-background",
        className,
      )}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-1 border-b border-border px-3 py-2 flex-wrap bg-muted/30">
        {variant === "simple" && (
          <>
            <button
              type="button"
              className="p-1.5 hover:bg-muted rounded"
              title={__("AI Assist", "plugin-ui")}
            >
              <Sparkles className="size-4" />
            </button>
            <div className="w-px h-6 bg-border mx-1" />
          </>
        )}

        <ToolbarSelect value={textStyle} onChange={handleTextStyleChange}>
          <option value="Paragraph">{__("Paragraph", "plugin-ui")}</option>
          <option value="Heading 1">{__("Heading 1", "plugin-ui")}</option>
          <option value="Heading 2">{__("Heading 2", "plugin-ui")}</option>
          {variant === "full" && (
            <option value="Heading 3">{__("Heading 3", "plugin-ui")}</option>
          )}
        </ToolbarSelect>

        <ToolbarSelect value={fontFamily} onChange={handleFontFamilyChange}>
          <option value="Sans Serif">{__("Sans Serif", "plugin-ui")}</option>
          <option value="Serif">{__("Serif", "plugin-ui")}</option>
          {variant === "full" && (
            <option value="Monospace">{__("Monospace", "plugin-ui")}</option>
          )}
        </ToolbarSelect>

        {variant === "full" && (
          <ToolbarSelect value={fontSize} onChange={handleFontSizeChange}>
            <option>12 px</option>
            <option>14 px</option>
            <option>16 px</option>
            <option>18 px</option>
          </ToolbarSelect>
        )}

        <div className="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Bold", "plugin-ui")}
          onClick={() => executeCommand("bold")}
        >
          <Bold className="size-4" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Italic", "plugin-ui")}
          onClick={() => executeCommand("italic")}
        >
          <Italic className="size-4" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Underline", "plugin-ui")}
          onClick={() => executeCommand("underline")}
        >
          <Underline className="size-4" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Strikethrough", "plugin-ui")}
          onClick={() => executeCommand("strikeThrough")}
        >
          <Strikethrough className="size-4" />
        </button>

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Link", "plugin-ui")}
          onClick={() => {
            const url = prompt(__("Enter URL:", "plugin-ui"));
            if (url) executeCommand("createLink", url);
          }}
        >
          <Link className="size-4" />
        </button>

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Quote", "plugin-ui")}
          onClick={() => executeCommand("formatBlock", "blockquote")}
        >
          <Quote className="size-4" />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Bullet List", "plugin-ui")}
          onClick={() => executeCommand("insertUnorderedList")}
        >
          <List className="size-4" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Numbered List", "plugin-ui")}
          onClick={() => executeCommand("insertOrderedList")}
        >
          <ListOrdered className="size-4" />
        </button>

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Align Left", "plugin-ui")}
          onClick={() => executeCommand("justifyLeft")}
        >
          <AlignLeft className="size-4" />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        <button
          type="button"
          className="p-1.5 hover:bg-muted rounded"
          title={__("Link", "plugin-ui")}
          onClick={() => {
            const url = prompt(__("Enter URL:", "plugin-ui"));
            if (url) executeCommand("createLink", url);
          }}
        >
          <Link className="size-4" />
        </button>

        {variant === "full" && (
          <>
            <button
              type="button"
              className="p-1.5 hover:bg-muted rounded"
              title={__("Image", "plugin-ui")}
              onClick={() => {
                const url = prompt(__("Enter image URL:", "plugin-ui"));
                if (url) executeCommand("insertImage", url);
              }}
            >
              <Image className="size-4" />
            </button>

            <div className="w-px h-6 bg-border mx-1" />

            <button
              type="button"
              className="p-1.5 hover:bg-muted rounded"
              title={__("Redo", "plugin-ui")}
              onClick={() => executeCommand("redo")}
            >
              <Redo className="size-4" />
            </button>
            <button
              type="button"
              className="p-1.5 hover:bg-muted rounded"
              title={__("Undo", "plugin-ui")}
              onClick={() => executeCommand("undo")}
            >
              <Undo className="size-4" />
            </button>

            <button
              type="button"
              className="p-1.5 hover:bg-muted rounded ml-auto"
              title={__("More", "plugin-ui")}
            >
              <MoreVertical className="size-4" />
            </button>
          </>
        )}
      </div>

      {/* Content Area */}
      <div
        className="relative resize-y overflow-auto min-h-[100px]"
        style={{ maxHeight: "500px" }}
      >
        <div
          ref={editorRef}
          contentEditable
          className="w-full h-full px-3 py-2 text-sm outline-none bg-transparent prose prose-sm max-w-none"
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => {
            if (e.currentTarget.textContent?.trim() === "") {
              e.currentTarget.innerHTML = "";
            }
            if (onChange) {
              onChange(e.currentTarget.innerHTML);
            }
          }}
          style={{
            minHeight: variant === "full" ? "100px" : "120px",
          }}
        />
        {showContentAction && (
          <button
            type="button"
            className={cn(
              "absolute bottom-2 right-2 inline-flex items-center gap-1.5 p-1.5 hover:bg-muted rounded",
              contentAction?.className,
            )}
            title={contentAction?.title ?? __("AI Assist", "plugin-ui")}
            onClick={contentAction?.onClick}
          >
            {contentActionIcon}
            {showContentActionContent ? contentAction?.content : null}
          </button>
        )}
      </div>

      <style>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: hsl(var(--muted-foreground));
          pointer-events: none;
        }
        [contenteditable]:focus {
          outline: none;
        }
      `}</style>
    </div>
  );
}

export {
  RichTextEditor,
  type RichTextEditorProps,
  type RichTextEditorContentAction,
};
