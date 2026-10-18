# Provider

A provider shares a value with every component below it, like a global variable.
This prevents needing to pass props down through each level,
and create one source of truth and prevents having
multiple copies of the same data.

Put providers in `app/providers/`, and create
the context they provide next to the data it belongs to.
A authProvider that uses firebase auth should import
its context from `app/domain/firebase/types.ts`.

## Context

Essantialy the variable / data container.

```ts
import { createContext } from "react";

export const Context = createContext<undefined>(undefined);
```

Replace `undefined` with the type of the value you want to share.

## Provider.tsx

Place your provider in the `app/providers/` directory.
Filename should be its content + provider.
So an auth provider should be called `AuthProvider.tsx`.

`app/providers/Provider.tsx`

```tsx
import { type ReactNode } from "react";
import { Context } from "~/domain";

export default function Provider({ children }: { children?: ReactNode }) {
    return (
        <Context.Provider value={undefined}>
            {children}
        </Context.Provider>
    );
}
```

Wrap the part of the app that needs the value, e.g. in `app/root.tsx`:

```tsx
<Provider>
    <Outlet />
</Provider>
```

Read the value in a component with `useContext(Context)`.
Idealy create a hook that uses the context.
