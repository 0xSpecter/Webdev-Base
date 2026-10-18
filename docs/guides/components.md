# Components

A component is a function that returns a displayed element.
If the function does not return an element, but rather
for example data, it should be put elsewhere.

Each component gets its own folder in `app/components/` with three files:

```text
app/components/Tag/
├── Tag.tsx           # The component
├── Tag.module.scss   # Its styles
└── Tag.stories.tsx   # Its Storybook stories
```

Some components may differ by having sub-components.
Its recommended to rather create sub-components then having
multiple component functions in one file.
A sub-component should only be used by its parent and not
imported elsewhere.

Boilerplate component code using styling.

> Not all components use styling but most will do to some extent.

## Comp.tsx

```tsx
import type { ReactNode } from "react";
import styles from "./Comp.module.scss";
import { type Styling, classNames } from "~/style";

export type CompStyling = Pick<
    Styling,
    "color" | "rounded",
>;

interface CardProps {
    children?: ReactNode,
    className?: string,
    styling?: TagStyling,
}

export default function Tag({
    children,
    className = "",
    styling = {
        variant: 'filled',
        color: 'primary',
        size: 'sm',
        rounded: 'pill',
        font: 'mono',
    },
}: CardProps) {
    return (
        <span className={classNames(styles, styling, styles.comp, className)}>
            {children}
        </span>
    );
}
```

## Comp.module.scss

```scss
@use "constants" as *;
@use "sass:map";

.comp {
  @include basic-colors;
  @include basic-rounded;
}
```

## Comp.stories.tsx

```tsx
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Comp, { type CompStyling } from "./Comp";
import { getStylingArgTypes } from "~/stories/styling";

type CompArgs = ComponentProps<typeof Comp> & CompStyling;

const meta = {
    title: "Components/Comp",
    component: Comp,
    parameters: {
        layout: "centered",
    },
    args: {
        children: "Ima Component",
        color: "primary",
        rounded: "sharp",
    },
    argTypes: getStylingArgTypes("color", "rounded"),
    render: ({ color, rounded, ...props }) => {
        const styling: TagStyling = { color, rounded };
        return <Comp {...props} styling={styling} />;
    },
} satisfies Meta<CompArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
```
