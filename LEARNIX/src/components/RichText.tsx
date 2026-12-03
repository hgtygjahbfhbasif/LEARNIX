import { Fragment } from "react";

/**
 * Prose that may contain `inline code`. Code spans render as isolated
 * left-to-right runs, so snippets like `int &x` or `f"{name}"` stay readable
 * inside Arabic (right-to-left) sentences instead of being reordered.
 */
export function RichText({ text }: { text: string }) {
  if (!text.includes("`")) return <>{text}</>;
  const parts = text.split(/(`[^`\n]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.length > 2 && part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} dir="ltr" className="lx-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
