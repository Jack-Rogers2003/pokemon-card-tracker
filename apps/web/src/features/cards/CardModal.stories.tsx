import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { Card } from "../../api/client";
import { CardModal } from "./CardModal";

const card: Card = {
  id: "en:base1-4",
  language: "en",
  set_id: "base1",
  name: "Charizard",
  number: "4",
  image_path: null,
  image_hires_url: null,
};

const meta = {
  component: CardModal,
  args: { card, onStatusChange: fn(), onClose: fn() },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CardModal>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Unmarked: Story = {};
export const InCollection: Story = { args: { status: "have" } };
export const OnWishlist: Story = { args: { status: "want" } };
export const MarkAsWanted: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "I want this" }));
    await expect(args.onStatusChange).toHaveBeenCalledWith("want");
  },
};
