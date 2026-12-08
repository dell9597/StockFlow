"use client";
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
export const affected = {
  categories: [["categories"]],
  products: [["products"], ["inventory"], ["dashboard"]],
  orders: [["orders"], ["products"], ["inventory"], ["dashboard"]],
  inventory: [["inventory"], ["products"], ["dashboard"]],
} as const;
export function useWrite<T>(
  work: (v: T) => Promise<unknown>,
  keys: readonly QueryKey[],
  onSuccess?: () => void,
  mutationKey?: QueryKey,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: work,
    mutationKey,
    retry: false,
    onSuccess,
    onSettled: () => Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}
