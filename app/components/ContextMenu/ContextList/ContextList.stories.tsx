import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import ContextList from "./ContextList";
import type { ContextMenuStyling } from "../ContextMenu";
import { getStylingArgTypes } from "~/stories/styling";

type ContextListArgs = Omit<ComponentProps<typeof ContextList>, "styling"> & ContextMenuStyling;

const meta = {
	title: "Components/ContextMenu/ContextList",
	parameters: {
		layout: "centered",
	},
	args: {
		commands: [
			{ text: "Copy" },
			{ text: "Paste" },
			{ text: "Delete" },
		],
		variant: "border",
		color: "default",
		rounded: "rounded",
		shadow: "flat",
	},
	argTypes: getStylingArgTypes("variant", "color", "rounded", "shadow"),
	render: ({ variant, color, rounded, shadow, ...props }) => {
		const styling: ContextMenuStyling = { variant, color, rounded, shadow };
		return <ContextList {...props} styling={styling} />;
	},
} satisfies Meta<ContextListArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
