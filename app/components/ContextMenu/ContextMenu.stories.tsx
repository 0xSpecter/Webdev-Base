import { useRef, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import ContextMenu, { type ContextMenuStyling } from "./ContextMenu";
import { getStylingArgTypes } from "~/stories/styling";

type ContextMenuArgs = Omit<ComponentProps<typeof ContextMenu>, "targetRef" | "styling"> & ContextMenuStyling;

function ContextMenuDemo({ variant, color, rounded, shadow, ...props }: ContextMenuArgs) {
	const targetRef = useRef<HTMLDivElement>(null);
	const styling: ContextMenuStyling = { variant, color, rounded, shadow };

	return (
		<div ref={targetRef} style={{ width: 400, height: 250, display: "grid", placeItems: "center", border: "2px dashed" }}>
			Right-click here
			<ContextMenu {...props} targetRef={targetRef} styling={styling} />
		</div>
	);
}

const meta = {
	title: "Components/ContextMenu",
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
	render: args => <ContextMenuDemo {...args} />,
} satisfies Meta<ContextMenuArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Nested: Story = {
	args: {
		commands: [
			{ text: "Copy" },
			{ text: "Paste" },
			{
				text: "More",
				subcommands: [
					{ text: "Rename" },
					{ text: "Duplicate" },
				],
			},
		],
	},
};
