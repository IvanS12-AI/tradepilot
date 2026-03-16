"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const navLinks = [
  { href: "#pricing", label: "Pricing" },
  { href: "#features", label: "Features" },
  { href: "/trades", label: "Trades" },
  { href: "#resources", label: "Resources" },
];

export function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="fixed left-0 right-0 top-0 z-50 border-b border-[#1E1F25]/50 bg-[#0B0B0F]/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366F1] to-[#A855F7] text-white shadow-lg shadow-[#6366F1]/20">
            <GeometricLogo className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            TradePilot
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#9CA3AF] transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <Link href="/auth/sign-in">
          <motion.span
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-10 items-center rounded-lg bg-gradient-to-r from-[#6366F1] to-[#A855F7] px-5 text-sm font-semibold text-white shadow-lg shadow-[#6366F1]/25 transition hover:shadow-[#6366F1]/40"
          >
            Get Started
          </motion.span>
        </Link>
      </div>
    </motion.header>
  );
}

function GeometricLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M4 16L9 11L13 15L20 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 8H8V12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
