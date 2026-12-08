import type { Meta, StoryObj } from "@storybook/react-vite";
import { Logo } from "./Logo";

const meta = { component: Logo } satisfies Meta<typeof Logo>;
export default meta;

type Story = StoryObj<typeof meta>;
export const OnLightSurface: Story = {};
export const OnDarkSurface: Story = {
  args: { light: true },
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-lg bg-slate-950 p-6">
        <Story />
      </div>
    ),
  ],
};
