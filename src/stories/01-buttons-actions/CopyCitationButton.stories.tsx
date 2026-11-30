import type { Meta, StoryObj } from "@storybook/react";
import { CopyCitationButton, formatCitation, type CopyCitationState } from "../../components/actions/CopyCitationButton";
import { highlight, Matrix, penpot, sample, Stack } from "../helpers";

const article = sample[highlight.articleId] ?? Object.values(sample)[0];
const source = { title: article.title, author: article.author, publication: article.publication, url: article.sourceUrl ?? article.url, publishedAt: article.publishedAt ?? article.savedAt };
const passage = { ...source, quote: highlight.text };

const meta: Meta<typeof CopyCitationButton> = {
  title: "01 · Buttons & Actions/CopyCitationButton",
  component: CopyCitationButton,
  parameters: penpot("CopyCitationButton"),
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
  render: () => <CopyCitationButton citation={source} copy={() => Promise.reject(new Error("NotAllowedError"))} />,
};
