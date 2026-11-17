import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyCitationButton, formatCitation } from "../src/components/actions/CopyCitationButton";

const source = { title: "The Internet Should Have Gardens", author: "Mara Solis", publication: "Elsewhere Journal", url: "https://example.org/gardens", publishedAt: "2024-03-02T09:00:00Z" };

describe("CopyCitationButton", () => {
  it("formats a citation, with and without a quoted passage", () => {
    expect(formatCitation(source)).toBe("Mara Solis, “The Internet Should Have Gardens”, Elsewhere Journal (2024). https://example.org/gardens");
    expect(formatCitation({ title: "Untitled", quote: "  Slow places.  " })).toBe("“Slow places.” — “Untitled”.");
  });

  it("copies the citation to the clipboard, shows Copied, then returns to Default", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    try {
      const onCopied = vi.fn();
      render(<CopyCitationButton citation={{ ...source, quote: "Slow places that reward returning." }} onCopied={onCopied} resetAfter={1500} />);
      await user.click(screen.getByRole("button", { name: "Copy citation" }));

      const expected = "“Slow places that reward returning.” — Mara Solis, “The Internet Should Have Gardens”, Elsewhere Journal (2024). https://example.org/gardens";
      expect(await navigator.clipboard.readText()).toBe(expected);
      expect(onCopied).toHaveBeenCalledWith(expected);
      expect(screen.getByRole("button", { name: "Copied" })).toHaveAttribute("data-state", "copied");
      expect(screen.getByRole("status")).toHaveTextContent("Citation copied to the clipboard");

      act(() => vi.advanceTimersByTime(1500));
      expect(screen.getByRole("button", { name: "Copy citation" })).toHaveAttribute("data-state", "default");
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows Error when the clipboard is refused, and recovers on retry", async () => {
    const user = userEvent.setup();
    const copy = vi.fn().mockRejectedValueOnce(new Error("NotAllowedError")).mockResolvedValueOnce(undefined);
    const onError = vi.fn();
    render(<CopyCitationButton citation="A citation" copy={copy} onError={onError} />);

    await user.click(screen.getByRole("button", { name: "Copy citation" }));
    expect(onError).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Couldn’t copy" })).toHaveAttribute("data-state", "error");
    expect(screen.getByRole("status")).toHaveTextContent("Couldn’t reach the clipboard");

    await user.click(screen.getByRole("button", { name: "Couldn’t copy" }));
    expect(copy).toHaveBeenLastCalledWith("A citation");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("falls back to execCommand when the async Clipboard API is missing", async () => {
    const original = Object.getOwnPropertyDescriptor(window.navigator, "clipboard");
    Object.defineProperty(window.navigator, "clipboard", { value: undefined, configurable: true });
    const originalExec = document.execCommand;
    const exec = vi.fn(() => true);
    document.execCommand = exec as unknown as typeof document.execCommand;
    try {
      render(<CopyCitationButton citation="Fallback text" />);
      await userEvent.click(screen.getByRole("button", { name: "Copy citation" }));
      expect(exec).toHaveBeenCalledWith("copy");
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    } finally {
      document.execCommand = originalExec;
      if (original) Object.defineProperty(window.navigator, "clipboard", original);
      else delete (window.navigator as { clipboard?: unknown }).clipboard;
    }
  });

  it("can be pinned to a state for documentation", () => {
    render(<CopyCitationButton citation="x" state="error" />);
    expect(screen.getByRole("button", { name: "Couldn’t copy" })).toHaveClass("is-error");
  });
});
