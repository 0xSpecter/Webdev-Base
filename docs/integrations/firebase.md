# Firebase

Everything Firebase lives in `app/domain/firebase/`:

```text
app/domain/firebase/
├── firebase.ts     # App init, exports `app`, `db` and `auth`
├── types.ts        # Document and result types
├── utils.ts        # Helpers, e.g. auth error mapping
├── firestore.ts    # Firestore reads and writes
└── auth.ts         # Sign up, log in, log out
```

## Setup

### 1. Create the project

In the [Firebase console](https://console.firebase.google.com/):

1. Create a project.
2. Add a **Web app** to it and copy the config values it shows.
3. Enable **Firestore Database**.
4. Enable **Authentication** → **Email/Password**.

### 2. Install

```sh
npm install firebase
```

### 3. Environment variables

Create `.env` in the project root and fill in the values from the web app
config:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Vite only exposes variables prefixed with `VITE_` to the client.
These values are not secret, access is controlled by Firestore security rules.

### 4. Connection

`app/domain/firebase/firebase.ts`

```ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Reuse the existing app on hot reload instead of initializing twice
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
```

## Boilerplate

The examples below use a `users` collection where each
document id is the user's auth `uid`. Swap in your own collections and fields.

### Types

`app/domain/firebase/types.ts`

```ts
import type { Timestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import type { ParseKeys } from "i18next";

export interface DbUser {
    uid: string,
    email: string,
    name: string,
    createdAt: Timestamp,
}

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

`app/domain/firebase/utils.ts`

Auth errors return a translation key, not a message, so the form translates
it with `t()` and it updates when the language changes. The keys live in
`app/i18n/locales/`.

```ts
import { FirebaseError } from "firebase/app";
import type { ParseKeys } from "i18next";
import type { AuthErrorField, AuthResult } from "./types";

type AuthError = { field: AuthErrorField, message: ParseKeys };

// Form-level errors, not tied to one input
function root(message: ParseKeys): AuthError {
    return { field: "root", message };
}

const authErrors: Record<string, AuthError> = {
    "auth/invalid-email": { field: "email", message: "validation.email" },
    "auth/email-already-in-use": { field: "email", message: "auth.emailInUse" },
    "auth/weak-password": { field: "password", message: "auth.weakPassword" },
    "auth/invalid-credential": root("auth.invalidCredentials"),
    "auth/user-not-found": root("auth.invalidCredentials"),
    "auth/wrong-password": root("auth.invalidCredentials"),
    "auth/too-many-requests": root("error.tooManyRequests"),
    "auth/network-request-failed": root("error.network"),
};

const fallbackError = root("error.generic");

// Turns a caught auth error into a failed AuthResult
export function toAuthError(error: unknown): AuthResult {
    const code = error instanceof FirebaseError ? error.code : "unknown";
    return { success: false, code, ...(authErrors[code] ?? fallbackError) };
}
```

In a form:

```tsx
const { t } = useTranslation();

const result = await logIn(email, password);
if (!result.success) {
    setError(result.field, { message: t(result.message) });
}
```

### Firestore

`app/domain/firebase/firestore.ts`

```ts
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    query,
    orderBy,
    Timestamp,
    type OrderByDirection,
} from "firebase/firestore";
import { db } from "./firebase";
import type { DbUser } from "./types";

// Creates the Firestore document for a user, not the auth user itself.
// Does nothing if the document already exists.
export async function createDbUser(uid: string, email: string) {
    const ref = doc(db, "users", uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
        return;
    }

    const user: DbUser = {
        uid,
        email,
        name: "",
        createdAt: Timestamp.now(),
    };
    await setDoc(ref, user);
}

export async function getDbUser(uid: string): Promise<DbUser | null> {
    const snapshot = await getDoc(doc(db, "users", uid));
    return snapshot.exists() ? (snapshot.data() as DbUser) : null;
}

export async function getDbUsers(
    field: keyof DbUser = "createdAt",
    direction: OrderByDirection = "desc",
): Promise<DbUser[]> {
    const snapshot = await getDocs(
        query(collection(db, "users"),
            orderBy(field, direction))
    );
    return snapshot.docs.map(doc => doc.data() as DbUser);
}

export async function updateDbUser(
    uid: string, 
    data: Partial<Omit<DbUser, "uid" | "createdAt">>
) {
    await updateDoc(doc(db, "users", uid), data);
}
```

`Timestamp` fields come back as `Timestamp`, not `Date`.
Call `.toDate()` when you need a `Date`.

### Database errors

`app/domain/firebase/utils.ts`

Firestore throws a `FirestoreError` with a `code` like `permission-denied`.
Map it to a translation key the same way as auth errors.

```ts
import { FirestoreError, type FirestoreErrorCode } from "firebase/firestore";
import type { ParseKeys } from "i18next";

const dbErrors: Partial<Record<FirestoreErrorCode, ParseKeys>> = {
    "permission-denied": "error.forbidden",
    "unauthenticated": "error.unauthorized",
    "not-found": "error.missing",
    "already-exists": "error.exists",
    "unavailable": "error.network",
    "deadline-exceeded": "error.timeout",
    "resource-exhausted": "error.tooManyRequests",
    "internal": "error.server",
};

// Turns a caught Firestore error into a translation key
export function toDbError(error: unknown): ParseKeys {
    if (error instanceof FirestoreError) {
        return dbErrors[error.code] ?? "error.generic";
    }
    return "error.generic";
}
```

`unavailable` usually means the client is offline. Firestore queues writes
while offline and sends them when it reconnects, so writes rarely fail with
it.

In a mutation:

```ts
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { updateDbUser } from "./firestore";
import { toDbError } from "./utils";

export function useUpdateDbUser(uid: string) {
    const { t } = useTranslation();
    return useMutation({
        mutationFn: (name: string) => updateDbUser(uid, { name }),
        onError: error => {
            // Show in a toast or next to the form
            console.error(t(toDbError(error)));
        },
    });
}
```

### Auth

`app/domain/firebase/auth.ts`

Functions return a result object instead of throwing, with a `field`
that tells a form which input to show the error on (`root` for form-level
errors).

```ts
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from "firebase/auth";
import { auth } from "./firebase";
import { createDbUser } from "./firestore";
import { toAuthError } from "./utils";
import type { AuthResult } from "./types";

export async function signUp(
    email: string, 
    password: string
): Promise<AuthResult> {
    try {
        const { user } = await createUserWithEmailAndPassword(
            auth,
            email,
            password,
        );
        await createDbUser(user.uid, email);
        return { success: true, user };
    } catch (error) {
        return toAuthError(error);
    }
}

export async function logIn(
    email: string, 
    password: string
): Promise<AuthResult> {
    try {
        const { user } = await signInWithEmailAndPassword(
            auth,
            email,
            password,
        );
        return { success: true, user };
    } catch (error) {
        return toAuthError(error);
    }
}

export function logOut() {
    return signOut(auth);
}

//  Resolves once Firebase has restored the session on page load.
// `auth.currentUser` is null until then, so don't rely on it directly.
//  Used when needed auth during function outside of hook capability
export function loggedIn(): Promise<boolean> {
    return new Promise(resolve => {
        const unsubscribe = onAuthStateChanged(auth, user => {
            unsubscribe();
            resolve(!!user);
        });
    });
}
```
