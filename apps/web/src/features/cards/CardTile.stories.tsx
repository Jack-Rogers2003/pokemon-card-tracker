import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CardTile } from "./CardTile";

const meta = {
  component: CardTile,
  args: {
    onStatusChange: fn(),
    onOpen: fn(),
    card: {
      id: "en:base1-4",
      language: "en",
      set_id: "base1",
      name: "Charizard",
      number: "4",
      image_path: null,
      image_hires_url: null,
    },
  },
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardTile>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Owned: Story = { args: { status: "have" } };
export const Wanted: Story = { args: { status: "want" } };
