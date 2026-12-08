import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PasswordField } from "./PasswordField";

const meta = {
  component: PasswordField,
  args: { label: "Password", autoComplete: "current-password" },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordField>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Empty: Story = {};
export const WithHint: Story = { args: { hint: "Use at least 12 characters." } };
export const Invalid: Story = { args: { error: "Password is too short.", value: "short" } };
export const ToggleVisibility: Story = {
  args: { defaultValue: "correct-horse-battery" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Password");
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(field).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }));
    await expect(field).toHaveAttribute("type", "password");
  },
};
