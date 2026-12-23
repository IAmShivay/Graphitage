"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ADMIN_ROUTES, ADMIN_STRINGS } from "@/constants/index";
import { isStaffRole } from "@/lib/admin-format";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/auth/authSlice";
import { useLazyGetMeQuery, useRefreshSessionMutation } from "@/redux/services/authApi";
import { PasswordSetup } from "./password-setup";
import { Spinner } from "./ui";


export function useSessionRestore() {
  const dispatch = useAppDispatch();
  const { status, token } = useAppSelector((state) => state.auth);
  const [refresh] = useRefreshSessionMutation();
  const [loadMe] = useLazyGetMeQuery();
  const started = useRef(false);

  useEffect(() => {
    if (status !== "checking" || started.current) return;
    started.current = true;
    (async () => {
      try {
        if (!token) await refresh().unwrap();
        await loadMe().unwrap();
      } catch {
        dispatch(logout());
      }
    })();
  }, [status, token, refresh, loadMe, dispatch]);

  return status;
}

export function AuthGate({ children }: { children: ReactNode }) {
  const status = useSessionRestore();
  const user = useAppSelector((state) => state.auth.user);
  const router = useRouter();
  const pathname = usePathname();
  const allowed = status === "authenticated" && user !== null && isStaffRole(user.role);

  useEffect(() => {
    if (status === "anonymous" || (status === "authenticated" && user && !isStaffRole(user.role))) {
      router.replace(`${ADMIN_ROUTES.LOGIN}?${ADMIN_ROUTES.NEXT_PARAM}=${encodeURIComponent(pathname)}`);
    }
  }, [status, user, router, pathname]);

  if (!allowed) {
    return (
      <div className="flex min-h-svh items-center justify-center gap-3 text-sm" style={{ backgroundColor: "var(--background)", color: "var(--text-muted)" }}>
        <Spinner />
        <span>{ADMIN_STRINGS.LOGIN.CHECKING}</span>
      </div>
    );
  }

  if (user.mustChangePassword) return <PasswordSetup />;

  return <>{children}</>;
}
