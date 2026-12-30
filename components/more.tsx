import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A title that opens. The line a reader needs stays on the page; the sentence behind it is one tap away.
// Native details/summary, as the FAQ rows: the text is in the HTML from the start, it opens without script, and
// the browser's find-in-page opens it. The plus/minus is the FAQ's (.pm, app/globals.css).
export function More({ title, className, titleClassName, children }: { title: ReactNode; className?: string; titleClassName?: string; children: ReactNode }) {
  return (
    <details className={cn("more", className)}>
      <summary>
        <h3 className={titleClassName}>{title}</h3>
        <span className="pm" aria-hidden="true" />
      </summary>
      <div className="more-body">{children}</div>
    </details>
  );
}
