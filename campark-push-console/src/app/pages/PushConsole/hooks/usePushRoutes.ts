/**
 * usePushRoutes.ts
 *
 * Manages site → endpoint route rules with localStorage persistence.
 */

import { useState, useEffect, useCallback } from "react";
import type { SiteRoute } from "../pushConsoleTypes";

const STORAGE_KEY = "campark_push_routes_v1";

interface UsePushRoutesReturn {
  routes: SiteRoute[];
  addRoute: (route: SiteRoute) => void;
  removeRoute: (id: string) => void;
  updateRoute: (id: string, updates: Partial<SiteRoute>) => void;
  isRouted: (siteId: number) => boolean;
}

function loadFromStorage(): SiteRoute[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(routes: SiteRoute[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(routes));
  } catch {
    // localStorage quota exceeded — silently ignore
  }
}

export function usePushRoutes(): UsePushRoutesReturn {
  const [routes, setRoutes] = useState<SiteRoute[]>(loadFromStorage);

  useEffect(() => {
    saveToStorage(routes);
  }, [routes]);

  const addRoute = useCallback((route: SiteRoute) => {
    setRoutes((prev) => {
      // Replace existing route for same site
      const without = prev.filter((r) => r.siteId !== route.siteId);
      return [...without, route];
    });
  }, []);

  const removeRoute = useCallback((id: string) => {
    setRoutes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateRoute = useCallback((id: string, updates: Partial<SiteRoute>) => {
    setRoutes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    );
  }, []);

  const isRouted = useCallback(
    (siteId: number) => routes.some((r) => r.siteId === siteId),
    [routes],
  );

  return { routes, addRoute, removeRoute, updateRoute, isRouted };
}
