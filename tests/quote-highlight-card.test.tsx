import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuoteHighlightCard } from "../src/components/reading/QuoteHighlightCard";

describe("QuoteHighlightCard", () => {
  const base = { quote: "Gardens, not feeds.", type: "Article" as const, author: "Mara Solis", initials: "MS", publication: "Elsewhere Journal" };
  it("renders Type = Default without a note panel", () => {
    const { container } = render(<QuoteHighlightCard {...base} />);
    expect(container.querySelector(".quote-card__note")).toBeNull();
    expect(screen.getByRole("button", { name: "Share highlight" })).toBeTruthy();
  });
  it("renders Type = With note when a note is passed", () => {
    render(<QuoteHighlightCard {...base} note="Sunday reading." />);
    expect(screen.getByText("Sunday reading.")).toBeTruthy();
  });
});
