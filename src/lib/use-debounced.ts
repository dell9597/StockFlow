"use client";
import { useState, useEffect } from "react";
export function useDebounced(value: string) {
  const [ready, set] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => set(value), 220);
    return () => clearTimeout(timer);
  }, [value]);
  return ready;
}
