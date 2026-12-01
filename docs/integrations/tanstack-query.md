# Tanstack Query

Tanstack Query is a query caching libray, its main purpose is to prevent
common issues when handeling api calls.

## QueryClient

The client managing queries, muations, erros and caching.

Its instanciated as follows:

```ts
export const queryClient = new QueryClient({
    // Sets default handeling so that every useMutation or useQuery does
    // not have to define the standard options, rather they just use the defaults.
    // Its also useful for having one place where certian logic lives.
    defaultOptions: { 
        mutations: { // Default options for mutations
            onError: (error) => {
                console.log(error)
            },
        },
        queries: { // Default options for queries
            // The retry options takes a function that returns a boolean on wheater
            // a failed query should be retried.
            // In this case it returns if its already retried 2 times, returning false it it has
            retry: (failureCount, error) => { 
                return failureCount < 2;
            },
        },
    },
});
```

You can access the queryClient in components with its related hook
`useQueryClient`. This is preffered over importing the orginal instance,
as its managed by the hook's related provider.

```ts
const queryClient = useQueryClient()
```

To use the `useQueryClient` hook you need to share it with the rest
of the pages by wrapping the root `<Outlet />` with the `<QueryClientProvider>`
and given it your instance of the queryClient.

```ts
import { queryClient } from "./domain/queryClient";

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Outlet />
        </QueryClientProvider>
    );
}
```

## QueryKeys

### What is a _queryKey_?

A queryKey is used to identify what data belongs to which query. Its similar to the key of a
key-value-store like a Hashmap or localStorage, where the value is the return value of the
api function. You can think of a queryKey like the key in `localStorage.setItem(key, value)`, where the
queryKey is the key and the value is what the last `queryFn` / api call returned.

Example:

```ts
const eventsQueryKey = ['events'] // <- QueryKey for getting all events
const usersQueryKey = ['users'] // <- QueryKey for getting all users
```

The reason for defining queryKeys as arrays is that a queryKey can consist of multiple
strings. This is to make it easier to relate and invalidate queries.

```ts
const upcommingEventsQueryKey = ['event', 'upcomming'] // <- QueryKey for getting upcomming events
const newAdminUsersQueryKey = ['users', 'new', 'admin'] // <- QueryKey for getting new admin users
```

### Invalidation

We preform invalidation of a queryKey when we mutate related data that might change what
the related query returns, aka saying that the current query is outdated.

it works kinda like this:

```ts
const eventsQueryKey = ['events']; // Defining a key

const events = getEvents(eventsQueryKey); // Fetching data and naming it ['events']

displayEvents(events) // Use fetched data

// Later ...

removeEvent(events[4]) // Remove the fifth event, getEvents now has outdated data, as it still contains the removed event.

invalidateQueries(eventsQueryKey) // Invalidate the query related to the given queryKey.
// This tell the client that the related query is outdated, prompting a refetch.
```

Say we have 3 queryKeys, in a tree like structure starting from the base key of `['events']`.

```ts
const eventsQueryKey = ['events']; // Defining a base key
const eventsUpcommingQueryKey = ['events', 'upcomming']; // The same as base but only upcomming
const eventsUpcommingFreeQueryKey = ['events', 'upcomming', 'free']; // The same as upcomming but only free events
```

You might think that to invalidate the related queries, you would have to
invalidate each one seperatly, like this:

```ts
invalidateQueries(eventsQueryKey) // Invalidates ['events']
invalidateQueries(eventsUpcommingQueryKey) // Invalidates ['events', 'upcomming']
invalidateQueries(eventsUpcommingFreeQueryKey) // Invalidates ['events', 'upcomming', 'free']
```

But queryKeys are actualy invalidated by prefix, meaning that invalidating `['events']`
also invalidates `['events', 'upcomming']` and `['events', 'upcomming', 'free']`.
This is why queryKeys are written like a tree and as an array.

```ts
invalidateQueries(eventsQueryKey) // Invalidates ['events'], ['events', 'upcomming'] and ['events', 'upcomming', 'free']
```

You don't just have to invalidate `['events']`, you can also invalidate lower prefixes.

```ts
invalidateQueries(eventsUpcommingQueryKey) // Invalidates ['events', 'upcomming'] and ['events', 'upcomming', 'free']
```

```ts
invalidateQueries(eventsUpcommingFreeQueryKey) // Invalidates ['events', 'upcomming', 'free']
```

Invalidating a key will only invalidate its children and not anything above it.
Invalidating `['user', 'events']` will only invalidate `['events']` and its children
not `['user']`. This is useful for creating dependant queries, where mutating user
might affect their events, but mutating events won't affect user.

### Dynamic queryKeys

QueryKeys don't have to be defined at compile time, only when the related query function is run.
This allows creating dynamic queryKeys, which is useful when, for example, fetching a spesific entry.

```ts
const userKey = (uid: number) => ['user', uid] // this creates a dynamic queryKey based on the users uid
```

Without dynamic queryKeys, getting 2 users using the same queryKey `['user']` would result in the second
query overwriting the first, or not running at all as the query is already marked as fresh from the first.

### Factory

A queryKey factory is a style of writing queryKeys popularised by xxx.
It keeps all keys in a single map and builds keys on top of its own keys,
spreading it to create a single new key.

All keys in a factory extend the all key, which then means that
invalidating the all key invalidates all the other keys in the map.
Building the keys on top of each other also prevents keys from drifting
or being accidantaly being changed.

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
    detail: (uid) => [...details, uid] as const, // get single entry with argument
}
```

Not only does this now only require us to invalidate _users_
to invalidate _relationships_, it can also be built in a tree style
where if _relationships_ also has a dependant table it can just build
itself on top of _relationships_ and it will still be invalidated by
invalidating _users_

> When importing keys from another module in domain
> be careful to import it from its respective `queryKeys`
> file and not `domain`.

## Queries

### useQuery

```ts
import { userKeys } from "./queryKeys"
import { getUsers } from "./api"

export function useGetUsers() {
    return useQuery({
        queryKey: userKeys.all,
        queryFn: getUsers(),
    });
}
```

### SkipToken

`skipToken` is a special value that when passing it as `queryFn` tells the query not to run.
Its a typescript workaround where allowes better handeling of when to fetch then enabled.

The problem with enabled is that condition and function are seperate
and typescript is to stupid too realize their connected.

The code under creates a typescript warning even thought it produces zero runetime errors.

```ts
export function useGetUser(uid: number | undefined) {
    return useQuery({
        queryKey: userKeys.all,
        queryFn: () => getUser(uid),
        enabled: uid !== undefined,
    });
}
```

With `skipToken`, the condition and the function are part of the same
expression, so typescript does not create a warning and is chill.
The function behaves the same but does not produce an error.

```ts
import { skipToken } from '@tanstack/react-query';

export function useGetUser(uid: number | undefined) {
    return useQuery({
        queryKey: userKeys.all,
        queryFn: uid !== undefined ? () => getUser(uid) : skipToken,
    });
}
```

## Mutations

### useMutation

```ts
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

```ts
const uid = 6769
```

```ts
const { mutate } = useCreateUser()
```

You can pass onSuccess, onError, etc as a argument to the mutate function in an options object
if you need custom actions taken.

```ts
mutate(uid, {
    onSuccess: data => {
        // :DD
    },
    onError: error => {
        // :((
    },
})
```

if you need to await data

```ts
const { mutateAsync } = useCreateUser()
// const { mutateAsync: mutate } = useCreateUser() // also possible to alias mutateAsync as just mutate
```

normal async function

```ts
async function submit(uid: string): User {
    const user = await mutateAsync(uid)
    return user
}
```

Promise _dot_ notation

```ts
const [user, setUser] = useState(null)

mutateAsync(uid).then(userData => setUser(userData));
```
