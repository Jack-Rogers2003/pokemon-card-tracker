import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta = { component: Button, args: { children: "Get started" } } satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Loading: Story = { args: { loading: true, children: "Signing in" } };
export const Large: Story = { args: { size: "lg" } };
