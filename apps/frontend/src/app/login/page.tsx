"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
} from "lucide-react";
import { apiFetch, AuthUser, UserRole } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const ROLE_OPTIONS: {
  value: UserRole;
  label: string;
  demoIdentifier: string;
  demoPassword: string;
}[] = [
  {
    value: "STUDENT",
    label: "Student",
    demoIdentifier: "student@centreguard.local",
    demoPassword: "Student@1234",
  },
  {
    value: "INSTRUCTOR",
    label: "Instructor",
    demoIdentifier: "instructor@centreguard.local",
    demoPassword: "Instructor@1234",
  },
  {
    value: "FACILITY_MANAGER",
    label: "Facility Manager",
    demoIdentifier: "facility@centreguard.local",
    demoPassword: "Facility@1234",
  },
  {
    value: "ADMIN",
    label: "Admin",
    demoIdentifier: "admin@centreguard.local",
    demoPassword: "Admin@1234",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>("STUDENT");
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setRoleDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRoleDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const currentRoleOption =
    ROLE_OPTIONS.find((opt) => opt.value === selectedRole) ?? ROLE_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiFetch<{ user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          role: selectedRole,
        }),
      });
      setUser(data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#fdf6f4] lg:grid-cols-2">
      {/* Left Half: Blank image placeholder left open for user banner */}
      <div className="hidden min-h-screen bg-white lg:block" aria-hidden="true" />

      {/* Right Half: Login Form Container */}
      <div className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          {/* Header Branding */}
          <div className="flex items-center justify-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-950 text-white shadow-sm">
              <ShieldCheck className="h-6 w-6 text-amber-400" />
            </div>
            <div className="text-left">
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                CentreGuard <span className="text-[#f48c25]">AI</span>
              </p>
              <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
                Training Centre Portal
              </p>
            </div>
          </div>

          {/* Main Login Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-lg shadow-slate-900/5 sm:p-9">
            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* First line: Login as + dropdown box with down arrow */}
              <div className="flex items-center gap-3.5">
                <span className="shrink-0 text-xl font-semibold text-slate-900">
                  Login as
                </span>

                <div ref={dropdownRef} className="relative flex-1">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={roleDropdownOpen}
                    onClick={() => setRoleDropdownOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-lg bg-[#f9efee] px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-[#f4e4e2] focus:outline-none focus:ring-2 focus:ring-[#f48c25]/40"
                  >
                    <span>{currentRoleOption.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-600 transition-transform duration-150 ${
                        roleDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {roleDropdownOpen && (
                    <ul
                      role="listbox"
                      aria-label="Select login role"
                      className="absolute left-0 right-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
                    >
                      {ROLE_OPTIONS.map((option) => {
                        const isSelected = option.value === selectedRole;
                        return (
                          <li key={option.value} role="option" aria-selected={isSelected}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRole(option.value);
                                setRoleDropdownOpen(false);
                                setError("");
                              }}
                              className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                                isSelected
                                  ? "bg-slate-200/80 font-semibold text-slate-900"
                                  : "text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              <span>{option.label}</span>
                              {isSelected && <Check className="h-4 w-4 text-slate-700" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {/* Above password: Username / ID */}
              <div className="relative pt-1">
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Username / ID"
                  aria-label="Username or ID"
                  className="w-full rounded-lg bg-[#f9efee] py-3 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f48c25]/40"
                />
                <User className="pointer-events-none absolute right-3.5 top-4 h-4 w-4 text-slate-600" />
              </div>

              {/* Below Username / ID: Password */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="w-full rounded-lg bg-[#f9efee] py-3 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f48c25]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 rounded p-1 text-slate-600 hover:text-slate-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full rounded-lg bg-[#f48c25] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#e07b16] disabled:opacity-60"
              >
                {submitting ? "Logging in..." : "Login"}
              </button>
            </form>

            <div className="mt-5 space-y-2 text-center">
              <Link
                href="/forgot-password"
                className="block text-sm font-bold text-slate-900 hover:text-[#e07b16]"
              >
                Forgot your password?
              </Link>
              <p className="text-xs text-slate-600">
                New student?{" "}
                <Link href="/register" className="font-semibold text-indigo-700 hover:underline">
                  Create student account
                </Link>
              </p>
            </div>
          </div>

          {/* Demo Quick-Fill Helper */}
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Demo Credentials (Click to Fill)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedRole(opt.value);
                    setIdentifier(opt.demoIdentifier);
                    setPassword(opt.demoPassword);
                    setRoleDropdownOpen(false);
                    setError("");
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition-colors hover:border-[#f48c25] hover:bg-[#fdf6f4]"
                >
                  <p className="font-semibold text-slate-800">{opt.label}</p>
                  <p className="truncate text-[11px] text-slate-500">{opt.demoIdentifier}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
