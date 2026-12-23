"use client";

import { useMemo } from "react";
import { ADMIN_ROLE } from "@/constants/index";
import { useGetRolesQuery } from "@/redux/services/workspaceApi";
import type { Role } from "@/lib/workspace-types";
import { usePermissions } from "./use-permissions";

export function useRoleNames() {
  const { data } = useGetRolesQuery();
  return useMemo(() => {
    const names = new Map((data ?? []).map((role) => [role.key, role.name]));
    return (key: string) => names.get(key) ?? key;
  }, [data]);
}

export function useAssignableRoles() {
  const { data, isLoading } = useGetRolesQuery();
  const { can, isAdmin } = usePermissions();
  const roles = useMemo(() => (data ?? []).filter((role) => role.isStaff), [data]);
  const canAssign = useMemo(
    () => (role: Role) => role.isStaff && (role.key === ADMIN_ROLE ? isAdmin : role.permissions.every((permission) => can(permission))),
    [can, isAdmin],
  );
  return { roles, canAssign, isLoading };
}
