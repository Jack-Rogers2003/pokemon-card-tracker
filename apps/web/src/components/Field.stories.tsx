import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field";
import { CloseIcon, SearchIcon } from "./Icons";

const meta = {
  component: Field,
  args: { label: "Email address", type: "email", placeholder: "you@example.com" },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithHint: Story = { args: { hint: "Use the address associated with your account." } };
export const Invalid: Story = {
  args: { value: "not-an-email", error: "Enter a valid email address." },
};
export const Disabled: Story = { args: { disabled: true, value: "reader@example.com" } };
export const ReadOnly: Story = { args: { readOnly: true, value: "reader@example.com" } };
export const SearchWithTrailingAction: Story = {
  args: {
    label: "Find a card",
    type: "search",
    placeholder: "Name or card number",
    trailing: (
      <button type="button" aria-label="Clear search" className="rounded p-1 text-slate-500">
        <CloseIcon className="size-4" />
      </button>
    ),
  },
};
export const SearchWithIcon: Story = {
  args: {
    label: "Search collection",
    type: "search",
    placeholder: "Charizard",
    trailing: <SearchIcon className="size-4 text-slate-500" />,
  },
};
