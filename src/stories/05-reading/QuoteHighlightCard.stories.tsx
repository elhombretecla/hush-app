import type { Meta, StoryObj } from "@storybook/react";
import { QuoteHighlightCard } from "../../components/reading/QuoteHighlightCard";
import { noop } from "../helpers";

// A saved passage. Passing a note turns it into Type = With note.
// Code-only for now: there is no QuoteHighlightCard in the Penpot UI Kit, so these stories carry `codeOnly`
// (listed under "Code only" on the Penpot sync page) instead of a `penpot(...)` mapping.
// Keep these as // comments: a /** */ block right above `meta` makes Storybook inject a second
// `parameters` key, which silently drops a penpot(...) mapping on the sync page.
const CODE_ONLY = { codeOnly: "QuoteHighlightCard — A saved passage with its source (Type: Default · With note). Not in Penpot yet." };
const meta: Meta<typeof QuoteHighlightCard> = {
  title: "05 · Reading Components/QuoteHighlightCard",
  component: QuoteHighlightCard,
  decorators: [(Story) => <div style={{ width: 360 }}>{Story()}</div>],
  args: {
    quote: "The internet should have gardens: slow places that reward returning, where nothing is ranked and everything is tended.",
    type: "Article",
    author: "Mara Solis",
    initials: "MS",
    publication: "Elsewhere Journal",
    onShare: noop,
    onMore: noop,
  },
  argTypes: { type: { control: "inline-radio", options: ["Article", "Newsletter", "Video", "Audio", "Post"] } },
};
export default meta;
type Story = StoryObj<typeof QuoteHighlightCard>;

export const Default: Story = { name: "Type: Default", parameters: CODE_ONLY };

export const WithNote: Story = {
  name: "Type: With note",
  parameters: CODE_ONLY,
  args: { note: "This is the argument for Sunday mornings: no feed, just the three long reads I actually chose." },
};
