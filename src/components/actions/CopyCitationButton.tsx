import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "../brand/Icon";
import { buttonClass } from "./Button";
import "./actions.css";

/**
 * CopyCitationButton: copies a formatted citation for a piece (or a passage from it) to the clipboard.
 * Penpot CopyCitationButton — Intent (Secondary · Ghost) × Size (Medium · Small) × State (Default · Copied · Error).
 */
export type CopyCitationState = "default" | "copied" | "error";

export interface CitationSource {
  title: string;
  author?: string;
  publication?: string;
  /** Full source URL. */
  url?: string;
  /** ISO date; only the year is cited. */
  publishedAt?: string;
  /** A highlighted passage to quote ahead of the reference. */
  quote?: string;
}

/** “Passage” — Author, “Title”, Publication (2024). https://… */
export function formatCitation({ quote, title, author, publication, url, publishedAt }: CitationSource) {
  const year = publishedAt && !Number.isNaN(Date.parse(publishedAt)) ? new Date(publishedAt).getFullYear() : undefined;
  const reference = [author, `“${title}”`, publication].filter(Boolean).join(", ") + (year ? ` (${year})` : "");
  return [quote ? `“${quote.trim()}” — ${reference}.` : `${reference}.`, url].filter(Boolean).join(" ");
}

/** Async Clipboard API, falling back to execCommand for non-secure contexts. Rejects when neither works. */
export async function copyToClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* permission denied or unavailable: try the legacy path */
    }
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = typeof document.execCommand === "function" && document.execCommand("copy");
  } finally {
    field.remove();
  }
  if (!ok) throw new Error("Clipboard unavailable");
}

const LOOK: Record<CopyCitationState, { icon: IconName; label: string; announce: string }> = {
  default: { icon: "quote", label: "Copy citation", announce: "" },
  copied: { icon: "check", label: "Copied", announce: "Citation copied to the clipboard" },
  error: { icon: "close", label: "Couldn’t copy", announce: "Couldn’t reach the clipboard. Try again." },
};

interface CopyCitationButtonProps {
  /** Ready-made citation text, or the source to format with formatCitation. */
  citation: string | CitationSource;
  size?: "sm" | "md";
  intent?: "secondary" | "ghost";
  /** Show a fixed state (Storybook, docs). Clicking still copies. */
  state?: CopyCitationState;
  /** How long "Copied" stays before returning to Default, in ms. */
  resetAfter?: number;
  onCopied?: (text: string) => void;
  onError?: (error: unknown) => void;
  /** Override the clipboard writer (tests, sandboxes). */
  copy?: (text: string) => Promise<void>;
  className?: string;
}

export function CopyCitationButton({ citation, size = "md", intent = "secondary", state, resetAfter = 2000, onCopied, onError, copy = copyToClipboard, className = "" }: CopyCitationButtonProps) {
  const [status, setStatus] = useState<CopyCitationState>("default");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const shown = state ?? status;
  const look = LOOK[shown];
  const text = typeof citation === "string" ? citation : formatCitation(citation);

  const handleClick = async () => {
    clearTimeout(timer.current);
    try {
      await copy(text);
      setStatus("copied");
      onCopied?.(text);
      timer.current = setTimeout(() => setStatus("default"), resetAfter);
    } catch (error) {
      // Error stays until the next attempt, so the reader can see it and retry.
      setStatus("error");
      onError?.(error);
    }
  };

  return (
    <>
      <button
        type="button"
        className={buttonClass({ intent, size }, `copy-citation is-${shown} ${className}`)}
        data-state={shown}
        title={shown === "error" ? "Couldn’t reach the clipboard. Click to try again." : text}
        onClick={handleClick}
      >
        <Icon name={look.icon} size={size === "sm" ? 16 : 20} />
        <span className="button__label">{look.label}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state ? "" : look.announce}
      </span>
    </>
  );
}
