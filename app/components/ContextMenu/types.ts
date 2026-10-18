import type { ReactNode } from "react";

interface BaseEntry {
	id: string,
	hidden?: boolean,
}

export interface Command extends BaseEntry {
	type?: "command",
	text: string,
	icon?: ReactNode,
	shortcut?: string,
	disabled?: boolean,
	danger?: boolean,
	onSelect?: () => void | boolean,   // return false to keep menu open
	subcommands?: MenuEntry[],
}

export interface CheckboxCommand extends Omit<Command, "type" | "subcommands"> {
	type: "checkbox",
	checked: boolean,
}

export interface CommandGroup extends BaseEntry {
	type: "group",
	label?: string,                    // optional sub-header
	commands: MenuEntry[],
}

export interface Separator extends BaseEntry {
	type: "separator",
}

export type MenuEntry = Command | CheckboxCommand | CommandGroup | Separator;
