import type { Meta, StoryObj } from "@storybook/react";
import { QuoteHighlightCard } from "../../components/reading/QuoteHighlightCard";
import { noop, penpot } from "../helpers";

// A saved passage. Passing a note turns it into Penpot's Type = With note. (A plain comment: a JSDoc block on `meta` makes Storybook inject a second `parameters` key, which drops the Penpot mapping.)
const meta: Meta<typeof QuoteHighlightCard> = {
  title: "05 · Reading Components/QuoteHighlightCard",
  component: QuoteHighlightCard,
  parameters: penpot("QuoteHighlightCard"),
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

export const Default: Story = { name: "Type: Default" };

export const WithNote: Story = {
  name: "Type: With note",
  args: { note: "This is the argument for Sunday mornings: no feed, just the three long reads I actually chose." },
};
