"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { LitrLogo } from "@/components/LitrLogo";
import { createBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!configured) {
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabase();
      if (!supabase) {
        setError("Supabase client is not configured.");
        return;
      }
      if (mode === "signup") {
        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        setNotice("Account created! Check your email to confirm, then sign in.");
        setMode("signin");
        return;
      }
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authErr) {
        setError("Invalid credentials. Please check your email and password.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#07111F] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#1E3350] bg-[#101E33] p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center">
          <LitrLogo size={42} showSubtitle />
          <p className="mt-4 text-xs font-medium tracking-wide text-slate-400">
            EVERY DROP COUNTS. EVERY SALE MATTERS.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Work Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required={configured}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@station.com"
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-sky-400"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-slate-300 mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              minLength={configured ? 12 : undefined}
              required={configured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#1E3350] bg-[#0B1728] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-sky-400"
            />
          </div>

          {notice && (
            <p role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              {notice}
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? mode === "signup"
                ? "Creating account..."
                : "Signing in..."
              : configured
              ? mode === "signup"
                ? "Create Litr Account"
                : "Sign In to Litr"
              : "Enter Preview Dashboard"}
            <ArrowRight className="h-4 w-4" />
          </button>

          {configured && (
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === "signin" ? "signup" : "signin"));
                setError(null);
                setNotice(null);
              }}
              className="w-full text-center text-xs text-sky-400 hover:text-sky-300 pt-1"
            >
              {mode === "signin"
                ? "Need an owner account? Create one"
                : "Already have an account? Sign in"}
            </button>
          )}
        </form>

        <div className="rounded-xl border border-[#1E3350] bg-[#0B1728] p-3.5 text-xs text-slate-400 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            Protected by Supabase Auth, TOTP MFA for Owners, and per-station Row Level Security.{" "}
            <Link href="/" className="text-sky-400 hover:underline">
              Back to dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
