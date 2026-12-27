export const STOCK_REFRESH_INTERVAL_MS = 5_000;

export const stockRefreshOptions = {
  staleTime: STOCK_REFRESH_INTERVAL_MS,
  refetchInterval: STOCK_REFRESH_INTERVAL_MS,
  refetchOnWindowFocus: "always",
} as const;
