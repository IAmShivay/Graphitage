"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_ROUTES, PERMISSIONS } from "@/constants/index";
import { AccessDenied, Skeleton } from "./ui";
import { usePermissions } from "./use-permissions";

export function SettingsIndex() {
  const { can } = usePermissions();
  const router = useRouter();
  const target = can(PERMISSIONS.ROLES_MANAGE) ? ADMIN_ROUTES.SETTINGS_ROLES : can(PERMISSIONS.STAGES_MANAGE) ? ADMIN_ROUTES.SETTINGS_STAGES : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return target ? <Skeleton className="h-72" /> : <AccessDenied />;
}
