import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardGridSkeleton } from "./CardGrid";

const meta = { component: CardGridSkeleton } satisfies Meta<typeof CardGridSkeleton>;
export default meta;

type Story = StoryObj<typeof meta>;
export const LoadingCards: Story = {};
