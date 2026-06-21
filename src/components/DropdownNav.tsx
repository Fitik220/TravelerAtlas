"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";

export function DropdownNav() {
  const { text } = useLanguage();
  const { user, loading, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    {
      href: "/explore",
      label: text.common.globe,
      borderColor: "border-[#FF6B6B]",
      hoverColor: "hover:text-[#20C997]",
    },
    {
      href: "/assistant",
      label: text.common.aiAssistant,
      borderColor: "border-[#20C997]",
      hoverColor: "hover:text-[#FFD93D]",
    },
    {
      href: "/tours",
      label: text.common.tourBuilder,
      borderColor: "border-[#A8E6CF]",
      hoverColor: "hover:text-[#FF6B6B]",
    },
    {
      href: "/compare",
      label: "Compare",
      borderColor: "border-[#FFD93D]",
      hoverColor: "hover:text-[#FF6B6B]",
    },
    {
      href: "/mood",
      label: "Mood",
      borderColor: "border-[#20C997]",
      hoverColor: "hover:text-[#FFD93D]",
    },
    {
      href: "/resorts",
      label: "Resorts",
      borderColor: "border-[#FF6B6B]",
      hoverColor: "hover:text-[#20C997]",
    },
    {
      href: "/blog",
      label: "Guides",
      borderColor: "border-[#A8E6CF]",
      hoverColor: "hover:text-[#FF6B6B]",
    },
  ];

  const initial = user?.firstName?.trim().charAt(0).toUpperCase() || user?.email.charAt(0).toUpperCase() || "U";
  const isAdmin = user?.role === "admin";

  return (
    <div ref={dropdownRef} className="relative flex items-center gap-3">
      <div className="relative">
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setIsAccountOpen(false);
          }}
          className="flex items-center gap-2 rounded-full border-2 border-[#FF6B6B] bg-white/50 px-4 py-2 text-sm font-medium text-[#2D2D2D] transition hover:bg-[#FF6B6B]/10"
        >
          Menu
          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen ? (
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border-2 border-[#FF6B6B] bg-white/95 shadow-lg backdrop-blur">
            <div className="space-y-2 p-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`block w-full rounded-lg border-2 bg-white/50 px-4 py-2 text-left text-sm text-[#2D2D2D] transition hover:bg-[#FF6B6B]/20 ${item.borderColor} ${item.hoverColor}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {loading ? (
        <span className="h-11 w-24 animate-pulse rounded-full border border-[#DDD] bg-white/70" />
      ) : !user ? (
        <Link
          href="/auth/login"
          className="inline-flex h-11 items-center rounded-full border border-[#FF6B6B] bg-white px-5 text-sm font-semibold text-[#FF6B6B] shadow-lg shadow-[#FF6B6B]/10 transition hover:bg-[#FF6B6B]/10"
        >
          Sign in
        </Link>
      ) : (
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsAccountOpen(!isAccountOpen);
              setIsOpen(false);
            }}
            className={`flex h-11 w-11 items-center justify-center rounded-full font-semibold shadow-lg ${
              isAdmin ? "bg-[#FFD93D] text-[#2D2D2D] shadow-[#FFD93D]/20" : "bg-[#FF6B6B] text-white shadow-[#FF6B6B]/20"
            }`}
            aria-label="Account menu"
          >
            {initial}
          </button>

          {isAccountOpen ? (
            <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[#DDD] bg-white/95 p-3 shadow-xl shadow-[#FF6B6B]/15 backdrop-blur">
              <div className="rounded-xl bg-[#FFFBF5] px-4 py-3">
                <p className="text-sm font-semibold text-[#2D2D2D]">Hello, {user.firstName || "traveler"}</p>
                {isAdmin ? <span className="mt-2 inline-flex rounded-full bg-[#FFD93D]/25 px-3 py-1 text-xs font-semibold text-[#2D2D2D]">Admin</span> : null}
              </div>
              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={() => setIsAccountOpen(false)}
                  className="mt-2 block rounded-xl px-4 py-3 text-sm font-semibold text-[#2D2D2D] transition hover:bg-[#FF6B6B]/10"
                >
                  Admin panel
                </Link>
              ) : null}
              <div className="my-2 h-px bg-[#DDD]" />
              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen(false);
                  signOut();
                }}
                className="block w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#FF6B6B] transition hover:bg-[#FF6B6B]/10"
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
