"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Building2, FolderKanban, Home, KeyRound, Layers, LogOut, Menu, Network, ShieldCheck, Users, X, type LucideIcon } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, NAV_STRINGS, PERMISSIONS, ROUTES, UI_MESSAGES } from "@/constants/index";
import { trapDialogFocus } from "@/lib/focus-trap";
import { useLogoutUserMutation } from "@/redux/services/authApi";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Avatar, cx } from "./ui";
import { usePermissions } from "./use-permissions";

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  exact: boolean;
  permission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: ADMIN_ROUTES.ROOT, label: ADMIN_STRINGS.NAV.HOME, Icon: Home, exact: true },
  { href: ADMIN_ROUTES.PROJECTS, label: ADMIN_STRINGS.NAV.PROJECTS, Icon: FolderKanban, exact: false },
  { href: ADMIN_ROUTES.PEOPLE, label: ADMIN_STRINGS.NAV.PEOPLE, Icon: Users, exact: true },
  { href: ADMIN_ROUTES.ORG_CHART, label: ADMIN_STRINGS.NAV.ORG_CHART, Icon: Network, exact: false },
  { href: ADMIN_ROUTES.CLIENTS, label: ADMIN_STRINGS.NAV.CLIENTS, Icon: Building2, exact: false, permission: PERMISSIONS.CLIENTS_VIEW },
];

const SETTINGS_ITEMS: NavItem[] = [
  { href: ADMIN_ROUTES.SETTINGS_ROLES, label: ADMIN_STRINGS.NAV.ROLES, Icon: ShieldCheck, exact: false, permission: PERMISSIONS.ROLES_MANAGE },
  { href: ADMIN_ROUTES.SETTINGS_STAGES, label: ADMIN_STRINGS.NAV.STAGES, Icon: Layers, exact: false, permission: PERMISSIONS.STAGES_MANAGE },
];

function isActive(pathname: string, href: string, exact: boolean) {
  if (exact) return pathname === href || (href === ADMIN_ROUTES.PEOPLE && /^\/admin\/people\/(?!org-chart)/.test(pathname));
  return pathname.startsWith(href);
}

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const { href, label, Icon, exact } = item;
  const active = isActive(pathname, href, exact);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors", !active && "hover:bg-[var(--card-bg)]")}
      style={active ? { backgroundColor: "rgba(var(--brand-accent-rgb), 0.14)", color: "var(--accent-ink)" } : { color: "var(--text-muted)" }}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </Link>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { can } = usePermissions();
  const settingsId = useId();
  const allowed = (item: NavItem) => !item.permission || can(item.permission);
  const settings = SETTINGS_ITEMS.filter(allowed);
  return (
    <nav aria-label={ADMIN_STRINGS.PRODUCT_NAME} className="flex flex-col gap-1">
      {NAV_ITEMS.filter(allowed).map((item) => (
        <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
      ))}
      {settings.length > 0 && (
        <div role="group" aria-labelledby={settingsId} className="mt-4 flex flex-col gap-1">
          <p id={settingsId} className="px-3 pb-1 font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
            {ADMIN_STRINGS.NAV.SETTINGS}
          </p>
          {settings.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </nav>
  );
}

function UserBlock({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = usePermissions();
  const router = useRouter();
  const [logoutUser, { isLoading }] = useLogoutUserMutation();

  const signOut = async () => {
    await logoutUser().unwrap().catch(() => undefined);
    router.replace(ADMIN_ROUTES.LOGIN);
  };

  return (
    <div className="flex flex-col gap-1 border-t pt-4" style={{ borderColor: "var(--card-border)" }}>
      <div className="flex items-center gap-3 px-2 pb-2">
        <Avatar name={user?.name} url={user?.avatarUrl} size={36} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{user?.roleName ?? user?.role}</p>
        </div>
      </div>
      <Link href={ADMIN_ROUTES.ACCOUNT} onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-[var(--card-bg)]" style={{ color: "var(--text-muted)" }}>
        <KeyRound className="h-4 w-4" />
        {ADMIN_STRINGS.NAV.ACCOUNT}
      </Link>
      <Link href={ROUTES.HOME} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-[var(--card-bg)]" style={{ color: "var(--text-muted)" }}>
        <ArrowUpRight className="h-4 w-4" />
        {ADMIN_STRINGS.NAV.BACK_TO_SITE}
      </Link>
      <button type="button" onClick={signOut} disabled={isLoading} className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--card-bg)]" style={{ color: "var(--text-muted)" }}>
        <LogOut className="h-4 w-4" />
        {ADMIN_STRINGS.NAV.LOGOUT}
      </button>
    </div>
  );
}

function Brand() {
  return (
    <Link href={ADMIN_ROUTES.ROOT} className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-black" style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}>
        G
      </span>
      <span className="leading-tight">
        <span className="block font-display text-sm font-extrabold tracking-widest">{NAV_STRINGS.BRAND_NAME}</span>
        <span className="block font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PRODUCT_NAME}</span>
      </span>
    </Link>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen || !drawerRef.current) return;
    document.documentElement.style.overflow = "hidden";
    const untrap = trapDialogFocus(drawerRef.current, () => setMenuOpen(false));
    return () => {
      document.documentElement.style.overflow = "";
      untrap();
    };
  }, [menuOpen]);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
      <a
        href={`#${UI_MESSAGES.MAIN_CONTENT_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:rounded-full focus:px-4 focus:py-2 focus:text-xs focus:font-black focus:uppercase focus:tracking-wider focus:shadow-lg"
        style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
      >
        {UI_MESSAGES.SKIP_TO_CONTENT}
      </a>
      <aside className="no-scrollbar sticky top-0 hidden h-svh flex-col gap-6 overflow-y-auto border-r p-4 lg:flex" style={{ borderColor: "var(--card-border)" }}>
        <div className="px-2 pt-2">
          <Brand />
        </div>
        <div className="flex-1">
          <NavLinks pathname={pathname} />
        </div>
        <UserBlock />
      </aside>

      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b px-4 py-3 lg:hidden" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--nav-bg)", backdropFilter: "blur(12px)" }}>
        <Brand />
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <button type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label={ADMIN_STRINGS.NAV.MENU} className="flex h-10 w-10 items-center justify-center rounded-full border" style={{ borderColor: "var(--card-border)" }}>
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" tabIndex={-1} aria-label={ADMIN_STRINGS.NAV.CLOSE_MENU} onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-black/60" />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={ADMIN_STRINGS.NAV.MENU}
            className="no-scrollbar absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col gap-6 overflow-y-auto border-l p-4"
            style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)" }}
          >
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label={ADMIN_STRINGS.NAV.CLOSE_MENU} className="flex h-9 w-9 items-center justify-center rounded-full border" style={{ borderColor: "var(--card-border)" }}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1">
              <NavLinks pathname={pathname} onNavigate={() => setMenuOpen(false)} />
            </div>
            <UserBlock onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <main id={UI_MESSAGES.MAIN_CONTENT_ID} tabIndex={-1} className="min-w-0">
        <div className="hidden justify-end px-6 pt-5 lg:flex">
          <ThemeSwitcher />
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:pt-2">{children}</div>
      </main>
    </div>
  );
}
