import styles from "./ContextList.module.scss";
import type { Command, CommandGrouping } from "../types";
import CommandElement from "../CommandElement/CommandElement";
import type { ContextMenuStyling } from "../ContextMenu";
import { classNames } from "~/style";
import { AnimatePresence } from "motion/react"

interface ContextListProps {
	commands: (Command | CommandGrouping)[],
	styling: ContextMenuStyling,
	className?: string,
}

export default function ContextList({ commands, styling, className = "" }: ContextListProps) {
	return (
		<ul className={classNames(styles, styling, styles.list, className)} role="menu">
			<AnimatePresence>
				{commands.map((command, index) => {
					return (
						<CommandElement
							key={`${command.text}-${index}`}
							styling={styling}
							{...command}
						/>
					)
				})}
			</AnimatePresence>
		</ul>
	);
}
