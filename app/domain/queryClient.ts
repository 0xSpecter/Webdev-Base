import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

declare module "@tanstack/react-query" {
    interface Register {
        defaultError: Error;
    }
}

export const queryClient = new QueryClient({
    queryCache: new QueryCache({
        onError: (error, query) => {
            if (query.meta?.silent) {
                return
            }

            console.error(`${query.meta?.errorMsg ?? "Failed to perform query"}`, error);
        },
    }),

    mutationCache: new MutationCache({
        onError: (error, _vars, _ctx, mutation) => {
            if (mutation.meta?.silent) return;

            console.error(`${mutation.meta?.errorMsg ?? "Failed to perform mutation"}`, error);
        },
    }),

    defaultOptions: {
        queries: {
            staleTime: 1000 * 30,
            gcTime: 1000 * 60 * 5,

            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
            refetchOnMount: true,

            retry: (failureCount, error) => {
                // if (error.response?.status === 404) {
                //     return false;
                // }
                return failureCount < 2;
            },
        },
    },
});
