import styles from "./CommandElement.module.scss";
import type { Command } from "../types";
import ContextList from "../ContextList/ContextList";
import { classNames } from "~/style";
import type { ContextMenuStyling } from "../ContextMenu";

export type CommandElementStyling = Pick<ContextMenuStyling, "color" | "rounded">;

interface CommandElementProps extends Command {
	styling: ContextMenuStyling,
}

export default function CommandElement({ text, func, subcommands, styling }: CommandElementProps) {
	return (
		<li className={classNames(styles, styling, styles.commandElement)}
			role="menuitem"
			aria-haspopup={subcommands ? "menu" : undefined}
		>
			<span>
				{text}
			</span>
			<span>
				{subcommands ? ">" : "x"}
			</span>
			{subcommands &&
				<ContextList className={styles.sublist} commands={subcommands} styling={styling} />
			}
		</li>
	);
}
