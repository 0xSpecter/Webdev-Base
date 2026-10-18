# Supabase

Everything Supabase lives in `app/domain/supabase/`:

```text
app/domain/supabase/
├── supabase.ts         # Client init, exports `supabase`
├── database.types.ts   # Generated from the database schema
├── types.ts            # Row and result types
├── utils.ts            # Helpers, e.g. auth error mapping
├── database.ts         # Table reads and writes
└── auth.ts             # Sign up, log in, log out
```

## Setup

### 1. Create the project

In the [Supabase dashboard](https://supabase.com/dashboard):

1. Create a project.
2. Go to **Project Settings** → **API Keys** and copy the project URL and
   the publishable key.
3. **Authentication** → **Sign In / Providers** → **Email** is on by default.
   With **Confirm email** on, users can't log in until they click the link.

### 2. Install

```sh
npm install @supabase/supabase-js
```

### 3. Environment variables

Create `.env` in the project root and fill in the values from step 1:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Vite only exposes variables prefixed with `VITE_` to the client.
These values are not secret, access is controlled by Row Level Security.
Never put the secret or `service_role` key in the client.

### 4. Database

Run this in the dashboard's **SQL Editor**. It creates a `profiles` table
(`auth.users` is taken by Supabase), turns on Row Level Security and adds a
trigger that creates a profile row whenever a user signs up.

```sql
create table public.profiles (
    id uuid primary key references auth.users on delete cascade,
    email text not null,
    name text not null default '',
    created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Signed in users can read profiles"
    on public.profiles for select
    to authenticated
    using (true);

create policy "Users can update their own profile"
    on public.profiles for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    insert into public.profiles (id, email)
    values (new.id, new.email);
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();
```

The trigger replaces Firebase's `createDbUser`. Creating the row from the
client wouldn't work with **Confirm email** on, since the user has no
session until they confirm.

### 5. Generate types

Generate TypeScript types from the schema. Rerun this whenever the schema
changes.

```sh
npx supabase login
npx supabase gen types typescript --project-id <project-id> \
    > app/domain/supabase/database.types.ts
```

The project id is the part before `.supabase.co` in the project URL.

### 6. Connection

`app/domain/supabase/supabase.ts`

```ts
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export const supabase = createClient<Database>(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
```

## Boilerplate

The examples below use the `profiles` table from step 4, where each row's
`id` is the user's auth id. Swap in your own tables and columns.

### Types

`app/domain/supabase/types.ts`

```ts
import type { User } from "@supabase/supabase-js";
import type { ParseKeys } from "i18next";
import type { Database } from "./database.types";

type Profiles = Database["public"]["Tables"]["profiles"];

export type DbUser = Profiles["Row"];
export type DbUserUpdate = Omit<Profiles["Update"], "id" | "created_at">;

export type AuthErrorField = "email" | "password" | "root";
export type AuthResult =
    | { success: true, user: User }
    | {
        success: false,
        field: AuthErrorField,
        message: ParseKeys,
        code: string,
    };
```

### Utils

`app/domain/supabase/utils.ts`

Auth errors return a translation key, not a message, so the form translates
it with `t()` and it updates when the language changes. The keys live in
`app/i18n/locales/`.

```ts
import {
    isAuthError,
    isAuthRetryableFetchError,
} from "@supabase/supabase-js";
import type { ParseKeys } from "i18next";
import type { AuthErrorField, AuthResult } from "./types";

type AuthError = { field: AuthErrorField, message: ParseKeys };

// Form-level errors, not tied to one input
function root(message: ParseKeys): AuthError {
    return { field: "root", message };
}

const authErrors: Record<string, AuthError> = {
    "email_address_invalid": { field: "email", message: "validation.email" },
    "user_already_exists": { field: "email", message: "auth.emailInUse" },
    "email_exists": { field: "email", message: "auth.emailInUse" },
    "weak_password": { field: "password", message: "auth.weakPassword" },
    "invalid_credentials": root("auth.invalidCredentials"),
    "email_not_confirmed": root("auth.emailNotConfirmed"),
    "over_request_rate_limit": root("error.tooManyRequests"),
    "over_email_send_rate_limit": root("error.tooManyRequests"),
};

const fallbackError = root("error.generic");

// Turns an auth error into a failed AuthResult
export function toAuthError(error: unknown): AuthResult {
    if (isAuthRetryableFetchError(error)) {
        return { success: false, code: "network", ...root("error.network") };
    }
    const code = (isAuthError(error) && error.code) || "unknown";
    return { success: false, code, ...(authErrors[code] ?? fallbackError) };
}
```

With **Confirm email** on, signing up with an email that's already
registered doesn't return `user_already_exists`, so nobody can use the form
to find out which emails have accounts.

In a form:

```tsx
const { t } = useTranslation();

const result = await logIn(email, password);
if (!result.success) {
    setError(result.field, { message: t(result.message) });
}
```

### Database

`app/domain/supabase/database.ts`

Supabase returns `{ data, error }` instead of throwing. These functions throw
the error so React Query can catch it.

```ts
import { supabase } from "./supabase";
import type { DbUser, DbUserUpdate } from "./types";

export async function getDbUser(id: string): Promise<DbUser | null> {
    const { data, error } = await supabase
        .from("profiles")
        .select()
        .eq("id", id)
        .maybeSingle();
    if (error) throw error;
    return data;
}

export async function getDbUsers(
    column: keyof DbUser = "created_at",
    direction: "asc" | "desc" = "desc",
): Promise<DbUser[]> {
    const { data, error } = await supabase
        .from("profiles")
        .select()
        .order(column, { ascending: direction === "asc" });
    if (error) throw error;
    return data;
}

export async function updateDbUser(id: string, data: DbUserUpdate) {
    const { error } = await supabase
        .from("profiles")
        .update(data)
        .eq("id", id);
    if (error) throw error;
}
```

Columns use the database's names, so `created_at`, not `createdAt`.
Timestamps come back as ISO strings. Use `new Date(row.created_at)` when you
need a `Date`.

An update that Row Level Security blocks doesn't return an error, it just
updates zero rows.

### Database errors

`app/domain/supabase/utils.ts`

Database errors have a `code` that is either a Postgres error code like
`23505` or a PostgREST code like `PGRST116`. Map it to a translation key the
same way as auth errors.

```ts
import type { PostgrestError } from "@supabase/supabase-js";
import type { ParseKeys } from "i18next";

const dbErrors: Record<string, ParseKeys> = {
    "42501": "error.forbidden", // Blocked by Row Level Security
    "23505": "error.exists", // Unique constraint
    "57014": "error.timeout", // Statement timeout
    "PGRST116": "error.missing", // .single() found no row
    "PGRST301": "error.unauthorized", // Invalid token
    "PGRST303": "auth.sessionExpired", // Expired token
};

// Turns a caught database error into a translation key
export function toDbError(error: unknown): ParseKeys {
    const code = (error as Partial<PostgrestError> | null)?.code;
    return (code && dbErrors[code]) || "error.generic";
}
```

In a mutation:

```ts
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { updateDbUser } from "./database";
import { toDbError } from "./utils";

export function useUpdateDbUser(id: string) {
    const { t } = useTranslation();
    return useMutation({
        mutationFn: (name: string) => updateDbUser(id, { name }),
        onError: error => {
            // Show in a toast or next to the form
            console.error(t(toDbError(error)));
        },
    });
}
```

### Auth

`app/domain/supabase/auth.ts`

Functions return a result object instead of throwing, with a `field`
that tells a form which input to show the error on (`root` for form-level
errors).

```ts
import { supabase } from "./supabase";
import { toAuthError } from "./utils";
import type { AuthResult } from "./types";

// With Confirm email on, the user can't log in until they confirm,
// but this still returns success so you can tell them to check their inbox.
export async function signUp(
    email: string,
    password: string,
): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) {
        return toAuthError(error);
    }
    return { success: true, user: data.user };
}

export async function logIn(
    email: string,
    password: string,
): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });
    if (error) {
        return toAuthError(error);
    }
    return { success: true, user: data.user };
}

export function logOut() {
    return supabase.auth.signOut();
}

// Resolves once Supabase has restored the session from storage.
// Use it when you need to check auth outside a component, e.g. in a loader.
// It doesn't check with the server; use `supabase.auth.getUser()` for that.
export async function loggedIn(): Promise<boolean> {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
}
```
