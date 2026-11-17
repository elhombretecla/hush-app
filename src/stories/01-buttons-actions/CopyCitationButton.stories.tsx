import type { Meta, StoryObj } from "@storybook/react";
import { CopyCitationButton, formatCitation, type CopyCitationState } from "../../components/actions/CopyCitationButton";
import { highlight, Matrix, sample, Stack } from "../helpers";

/**
 * Code-only on purpose: there is no CopyCitationButton in the Penpot UI Kit yet, so these stories carry
 * `codeOnly` (listed under "Code only" on the Penpot sync page) instead of a `penpot(...)` mapping.
 */
const CODE_ONLY = { codeOnly: "CopyCitationButton — Copies a formatted citation to the clipboard (Default · Copied · Error). Not in Penpot yet." };

const article = sample[highlight.articleId] ?? Object.values(sample)[0];
const source = { title: article.title, author: article.author, publication: article.publication, url: article.sourceUrl ?? article.url, publishedAt: article.publishedAt ?? article.savedAt };
const passage = { ...source, quote: highlight.text };

const meta: Meta<typeof CopyCitationButton> = {
  title: "01 · Buttons & Actions/CopyCitationButton",
  component: CopyCitationButton,
  args: { citation: passage, size: "md", intent: "secondary", resetAfter: 2000 },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
    intent: { control: "inline-radio", options: ["secondary", "ghost"] },
    state: { control: "inline-radio", options: [undefined, "default", "copied", "error"] },
    citation: { control: false },
  },
};
export default meta;

/** Real clipboard: click, then paste anywhere. */
export const Playground: StoryObj<typeof CopyCitationButton> = {
  parameters: CODE_ONLY,
  render: (args) => (
    <Stack
      width={520}
      items={[
        ["Copies", <code style={{ whiteSpace: "normal" }}>{formatCitation(passage)}</code>],
        ["Button", <CopyCitationButton {...args} />],
      ]}
    />
  ),
};

export const States: StoryObj = {
  name: "State: Default · Copied · Error",
  parameters: CODE_ONLY,
  render: () => (
    <Matrix
      columns={["Default", "Copied", "Error"]}
      rows={["Medium", "Small", "Ghost"]}
      render={(row, column) => (
        <CopyCitationButton citation={passage} state={column.toLowerCase() as CopyCitationState} size={row === "Small" ? "sm" : "md"} intent={row === "Ghost" ? "ghost" : "secondary"} />
      )}
    />
  ),
};

/** The clipboard is refused (permissions, sandboxed iframe): the button shows Error and retries on the next click. */
export const ClipboardUnavailable: StoryObj = {
  name: "Clipboard unavailable",
  parameters: CODE_ONLY,
  render: () => <CopyCitationButton citation={source} copy={() => Promise.reject(new Error("NotAllowedError"))} />,
};
