"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, ShieldCheck } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

export function NavBar() {
  const router = useRouter();
  const { firebaseUser, profile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-950"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <MapPin size={22} />
          </span>
          Local Services Finder
        </Link>

        <div className="flex items-center gap-2 text-sm font-medium">
          <Link
            className="rounded-full px-4 py-2 text-slate-700 hover:bg-slate-100"
            href="/"
          >
            Home
          </Link>
          {firebaseUser ? (
            <>
              <Link
                className="rounded-full px-4 py-2 text-slate-700 hover:bg-slate-100"
                href="/dashboard"
              >
                Dashboard
              </Link>
              {profile?.verified && (
                <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-3 py-2 text-emerald-700 sm:flex">
                  <ShieldCheck size={16} />
                  Verified
                </span>
              )}
              <button
                className="flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-white hover:bg-slate-800"
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                className="rounded-full px-4 py-2 text-slate-700 hover:bg-slate-100"
                href="/login"
              >
                Login
              </Link>
              <Link
                className="rounded-full bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                href="/signup"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
