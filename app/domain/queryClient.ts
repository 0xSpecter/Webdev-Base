import { QueryClient } from "@tanstack/react-query";

// Shared by QueryClientProvider in root.tsx and by code outside React that
// needs to read or invalidate the cache.
export const queryClient = new QueryClient();
