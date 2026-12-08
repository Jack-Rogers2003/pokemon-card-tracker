import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import type { Card } from "../../api/client";
import { CardGrid } from "./CardGrid";

const cards: Card[] = [
  {
    id: "en:base1-4",
    language: "en",
    set_id: "base1",
    name: "Charizard",
    number: "4",
    image_path: null,
    image_hires_url: null,
  },
  {
    id: "en:base1-58",
    language: "en",
    set_id: "base1",
    name: "Pikachu",
    number: "58",
    image_path: null,
    image_hires_url: null,
  },
  {
    id: "en:base1-15",
    language: "en",
    set_id: "base1",
    name: "Venusaur",
    number: "15",
    image_path: null,
    image_hires_url: null,
  },
];

const meta = {
  component: CardGrid,
  args: {
    cards,
    statuses: { "en:base1-4": "have", "en:base1-58": "want" },
    onStatusChange: fn(),
    onOpen: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-5xl p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardGrid>;
export default meta;

type Story = StoryObj<typeof meta>;
export const MixedCollection: Story = {};
export const Empty: Story = { args: { cards: [], statuses: {} } };
