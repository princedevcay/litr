"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Droplets,
  Fuel,
  LayoutDashboard,
  LogIn,
  Menu,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { LitrLogo } from "./LitrLogo";
import { useLitrStore } from "./LitrStoreProvider";

const NAV_ITEMS = [
  { href: "/", label: "Overview & Pumps", icon: LayoutDashboard },
  { href: "/tanks", label: "Fuel Stock & Deliveries", icon: Droplets },
  { href: "/shifts", label: "Attendants & Shifts", icon: Users },
  { href: "/sales", label: "Sales & Ledger", icon: Receipt },
  { href: "/loss-prevention", label: "Loss Prevention", icon: ShieldCheck },
  { href: "/settings", label: "Price & Pump Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    isPreviewMode,
    userEmail,
    signOut,
    organization,
    stations,
    selectedStationId,
    setSelectedStationId,
    alerts,
    toastMessage,
    clearToast,
  } = useLitrStore();

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const activeAlertCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="min-h-dvh bg-[#07111F] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#1E3350] bg-[#091526]">
        <div className="flex h-16 items-center px-5 border-b border-[#1E3350]">
          <Link href="/" className="focus-visible:outline-2 focus-visible:outline-sky-400 rounded">
            <LitrLogo size={30} showSubtitle />
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                    : "text-slate-400 hover:bg-[#101E33] hover:text-slate-100 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#1E3350] p-4 space-y-3">
          <div className="rounded-xl bg-[#101E33] border border-[#1E3350] p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <Fuel className="h-3.5 w-3.5" />
              <span>{organization.name}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {stations.length} stations • Default {organization.currency}
            </p>
          </div>
          {userEmail ? (
            <button
              type="button"
              onClick={() => void signOut()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#1E3350] bg-[#101E33] px-3 py-2 text-xs font-medium text-slate-300 hover:border-amber-500/40 hover:text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="truncate">Sign Out ({userEmail})</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#1E3350] bg-[#101E33] px-3 py-2 text-xs font-medium text-slate-300 hover:border-sky-500/40 hover:text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In / Create Account</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#091526] border-r border-[#1E3350]">
            <div className="flex h-16 items-center justify-between px-5 border-b border-[#1E3350]">
              <LitrLogo size={28} showSubtitle />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                        : "text-slate-400 hover:bg-[#101E33] hover:text-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {isPreviewMode && (
          <div className="bg-amber-500/10 border-b border-amber-500/25 px-4 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>
                <strong>Preview Mode:</strong> Supabase (<code className="text-amber-300">eu-west-2</code>) is connected.{" "}
                <Link href="/login" className="underline font-semibold text-sky-300 hover:text-sky-200">
                  Sign in or create an account
                </Link>{" "}
                to persist live multi-station records.
              </span>
            </div>
          </div>
        )}

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#1E3350] bg-[#07111F]/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-[#1E3350] bg-[#101E33] p-2 text-slate-300 hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-sky-400 shrink-0" />
              <label htmlFor="station-switcher" className="sr-only">
                Select station
              </label>
              <select
                id="station-switcher"
                value={selectedStationId}
                onChange={(e) => setSelectedStationId(e.target.value)}
                className="rounded-xl border border-[#1E3350] bg-[#101E33] px-3 py-1.5 text-sm font-medium text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {stations.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/loss-prevention"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-[#1E3350] bg-[#101E33] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/40"
            >
              <Bell className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">Alerts</span>
              {activeAlertCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
                  {activeAlertCount}
                </span>
              )}
            </Link>
            <Link
              href="/sales"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Daily Report</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Global Toast Feedback Region */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-[#0F2438] px-4 py-3 text-sm text-emerald-100 shadow-2xl"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
