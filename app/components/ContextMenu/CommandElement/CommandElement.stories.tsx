import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import CommandElement, { type CommandElementStyling } from "./CommandElement";
import { getStylingArgTypes } from "~/stories/styling";

type CommandElementArgs = Omit<ComponentProps<typeof CommandElement>, "styling"> & CommandElementStyling;

const meta = {
	title: "Components/ContextMenu/CommandElement",
	parameters: {
		layout: "centered",
	},
	args: {
		text: "Command",
		color: "default",
		rounded: "rounded",
	},
	argTypes: getStylingArgTypes("color", "rounded"),
	render: ({ color, rounded, ...props }) => {
		const styling: CommandElementStyling = { color, rounded };
		return <CommandElement {...props} styling={styling} />;
	},
} satisfies Meta<CommandElementArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSubcommands: Story = {
	args: {
		subcommands: [
			{ text: "Rename" },
			{ text: "Duplicate" },
		],
	},
};
