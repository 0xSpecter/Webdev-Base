import type { Meta, StoryObj } from "@storybook/react-vite";
import styles from "./Fonts.module.scss";
import Card from "~/components/Card/Card";

// Remember to sync with installed fonts
const fonts = [
	{ name: "Roboto", variable: "--font" },
	{ name: "Aleo", variable: "--font-paragraph" },
	{ name: "Courier Prime", variable: "--font-paragraph-mono" },
	{ name: "Bebas Neue", variable: "--font-header" },
	{ name: "JetBrains Mono", variable: "--font-code" },
	{ name: "Datatype", variable: "--font-data" },
	{ name: "Comic Relief", variable: "--font-comic" },
	{ name: "VT323", variable: "--font-pixel" },
	{ name: "Kode Mono", variable: "--font-kode" },
	{ name: "Bytesized", variable: "--font-byte" },
];

const glyphUpper = "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Æ Ø Å"
const glyphLower = "a b c d e f g h i j k l m n o p q r s t u v w x y z æ ø å"
const glyphNumber = "0 1 2 3 4 5 6 7 8 9"
const glyphSign = "! ? & @ # % (  ) [  ] {  }"

interface FontsProps {
	text: string,
	size: number,
	weight: number,
}

// makeshift component
function Fonts({ text, size, weight }: FontsProps) {
	return (
		<div className={styles.fonts}>
			{fonts.map(({ name, variable }) => (
				<Card className={styles.font}
					key={variable}
				>
					<header className={styles.header}>
						<h2 className={styles.name}>{name}</h2>
						<code className={styles.variable}>var({variable})</code>
					</header>
					<div style={{ fontFamily: `var(${variable})` }}>
						<p className={styles.sample}
							style={{ fontSize: `${size}rem`, fontWeight: weight }}>
							{text}
						</p>
						<p className={styles.glyphs}>{glyphLower}</p>
						<p className={styles.glyphs}>{glyphUpper}</p>
						<p className={styles.glyphs}>{glyphNumber}</p>
						<p className={styles.glyphs}>{glyphSign}</p>
					</div>
				</Card >
			))}
		</div>
	);
}

const meta = {
	title: "Theme/Fonts",
	component: Fonts,
	args: {
		text: "The quick brown fox jumps over the lazy dog",
		size: 2,
		weight: 400,
	},
	argTypes: {
		size: {
			control: { type: "range", min: 0.5, max: 6, step: 0.25 },
		},
		weight: {
			control: { type: "range", min: 100, max: 900, step: 100 },
		},
	},
} satisfies Meta<typeof Fonts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
