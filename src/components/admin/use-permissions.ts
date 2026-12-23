"use client";

import { useCallback, useMemo } from "react";
import { ADMIN_ROLE } from "@/constants/index";
import { useAppSelector } from "@/redux/hooks";

export function usePermissions() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === ADMIN_ROLE;
  const permissions = user?.permissions;
  const granted = useMemo(() => new Set(permissions ?? []), [permissions]);
  const can = useCallback((key: string) => isAdmin || granted.has(key), [isAdmin, granted]);
  const canAny = useCallback((...keys: string[]) => keys.some((key) => can(key)), [can]);
  return { user, can, canAny, isAdmin };
}
