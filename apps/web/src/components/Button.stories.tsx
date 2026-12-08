import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./Button";

const meta = {
  component: Button,
  args: { children: "Get started", onClick: fn() },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Light: Story = { args: { variant: "light" } };
export const OutlineLight: Story = {
  args: { variant: "outline-light", children: "Continue" },
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-lg bg-slate-950 p-5">
        <Story />
      </div>
    ),
  ],
};
export const Loading: Story = { args: { loading: true, children: "Signing in" } };
export const Large: Story = { args: { size: "lg" } };
export const Disabled: Story = { args: { disabled: true } };
