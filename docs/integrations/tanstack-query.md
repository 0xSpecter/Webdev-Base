# Tanstack Query

## queryKeys

### Factory

```ts
export const userKeys = {
    all: ['users'] as const, // base key

    details: [...userKeys.all, 'details'] as const, // list users
    detail: (uid) => [...details, uid] as const, // get user by uid
}
```

You can create factories on top of other queryKey objects
to handle dependancies.

Lets say we have a table which's primary key is a uid,
it is then resonable to expect that it might change if users
is changed / invalidated. For example: if a user is deleted,
its relationship table is also deleted. This makes the current
relationship query out of date, so we need to invalidate it.

We could invalidate them seperatly

```ts
    queryClient.invalidateQueries({ queryKey: userKeys.all });
    queryClient.invalidateQueries({ queryKey: relationshipKeys.all });
```

But thats clunky and with 10 tables, it would be 10 lines, which
is not good code practice, its ugly and is painfull to write out.

We could collect our query keys in an array, then loop thought them.

```ts
[userKeys.all, relationshipKeys.all].map(key => {
    queryClient.invalidateQueries({ queryKey: key });
})
```

This is cleaner but still requires you to create and update
the array of keys and still starts getting ugly with more keys.

The best way to handle dependancies like this is by building
the dependant key on-top of its dependancies like this.

```ts
import { userKeys } from "~/domain/users/userKeys.ts"

export const relationshipKeys = {
    all: [...userKeys.all, 'relationships'] as const, // base dependant key

    details: [...relationshipKeys.all, 'details'] as const, // get entire table
    detail: (uid) => [...details, uid] as const, // get
}
```

Not only does this now only require us to invalidate *users*
to invalidate *relationships*, it can also be built in a tree style
where if *relationships* also has a dependant table it can just build
itself on top of *relationships* and it will still be invalidated by
invalidating *users*

> When importing keys from another module in domain
> be careful to import it from its respective `queryKeys`
> file and not `domain`.

## queries

### useQuery

```ts
import { useSuspenseQuery } from "@tanstack/react-query";
import { userKeys } from "./queryKeys"
import { getUsers } from "./api"

export function useGetUsers() {
    return useSuspenseQuery({
        queryKey: userKeys.all,
        queryFn: getUsers(),
    });
}
```

## mutations

### useMutation

```ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userKeys } from "./queryKeys"
import { createUser } from "./api"

export function useCreateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (uid) => createUser(uid),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: userKeys.all });
        },
    });
}
```
