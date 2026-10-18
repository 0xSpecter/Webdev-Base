import styles from "./ContextMenu.module.scss";
import type { Styling } from "~/style";
import type { Command } from "./types";
import ContextList from "./ContextList/ContextList";
import { motion } from "motion/react"
import { useEffect, useRef, type RefObject } from "react";

export type ContextMenuStyling = Pick<Styling, "variant" | "color" | "rounded" | "shadow">;

interface ContextMenuProps {
	targetRef: RefObject<HTMLElement | null>,
	styling: ContextMenuStyling,
	commands: Command[],
}

export default function ContextMenu({ targetRef, styling, commands }: ContextMenuProps) {
	const menuRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const target = targetRef.current;
		const menu = menuRef.current;
		if (!target || !menu) return;

		const onContextMenu = (e: MouseEvent) => {
			e.preventDefault()
			const x = e.clientX;
			const y = e.clientY;

			menu.style.left = `${x}px`;
			menu.style.top = `${y}px`;

			if (menu.matches(":popover-open")) menu.hidePopover();
			menu.showPopover()
		}

		const onPointerDown = (e: PointerEvent) => {
			if (!menu.contains(e.target as Node)) menu.hidePopover();
		}

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") menu.hidePopover();
		}

		target.addEventListener("contextmenu", onContextMenu)
		document.addEventListener("pointerdown", onPointerDown)
		document.addEventListener("keydown", onKeyDown)
		return () => {
			target.removeEventListener("contextmenu", onContextMenu)
			document.removeEventListener("pointerdown", onPointerDown)
			document.removeEventListener("keydown", onKeyDown)
		}
	}, [targetRef])

	// when a menu item is clicked, close it, unless it opens a submenu
	const onClick = (e: React.MouseEvent) => {
		const item = (e.target as HTMLElement).closest('[role="menuitem"]');
		if (item && !item.hasAttribute("aria-haspopup")) {
			menuRef.current?.hidePopover();
		}
	};

	return (
		<motion.div className={styles.contextMenu}
			popover="manual"
			ref={menuRef}
			onClick={onClick}
		>
			<ContextList commands={commands} styling={styling} />
		</motion.div>
	);
}
