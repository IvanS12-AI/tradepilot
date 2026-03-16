"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { y: 16, opacity: 0 },
  show: { y: 0, opacity: 1 },
};

const cards = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const equityPoints = "0,100 25,80 50,60 75,45 100,20 125,35 150,50 175,65 200,40";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-28 pb-20 sm:px-6 sm:pt-36 sm:pb-28 lg:px-8">
      {/* Background gradient curve */}
      <div
        className="pointer-events-none absolute -left-1/2 top-0 h-[600px] w-[140%] opacity-40"
        aria-hidden
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#6366F1]/20 via-[#A855F7]/15 to-transparent" />
        <svg
          className="absolute left-0 top-20 w-full text-[#6366F1]/30"
          viewBox="0 0 800 200"
          fill="none"
        >
          <path
            d="M0 100 Q200 20 400 100 T800 100"
            stroke="url(#hero-curve)"
            strokeWidth="2"
            fill="none"
          />
          <defs>
            <linearGradient id="hero-curve" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#6366F1" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Radial glow behind cards */}
      <div
        className="pointer-events-none absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 translate-x-1/3 rounded-full bg-gradient-to-l from-[#6366F1]/20 to-transparent blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: Copy */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="text-center lg:text-left"
        >
          <motion.h1
            variants={item}
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Optimize Your{" "}
            <span className="bg-gradient-to-r from-[#6366F1] to-[#A855F7] bg-clip-text text-transparent">
              Trading Strategies
            </span>
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-5 max-w-xl text-lg text-[#9CA3AF] sm:text-xl"
          >
            Advanced analytics and AI-powered insights to elevate your trading
            performance.
          </motion.p>
          <motion.div
            variants={item}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            <Link href="/auth/sign-in">
              <motion.span
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-[#6366F1] to-[#A855F7] px-6 text-base font-semibold text-white shadow-xl shadow-[#6366F1]/30 transition hover:shadow-[#6366F1]/50"
              >
                Get Started
              </motion.span>
            </Link>
            <motion.a
              href="#demo"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex h-12 items-center rounded-xl border border-[#1E1F25] bg-[#111217]/80 px-6 text-base font-semibold text-white backdrop-blur transition hover:border-[#2d2e36] hover:bg-[#111217]"
            >
              View Demo
            </motion.a>
          </motion.div>
          <motion.p
            variants={item}
            className="mt-10 text-sm text-[#6B7280]"
          >
            Trusted by 3,000+ traders
          </motion.p>
        </motion.div>

        {/* Right: Dashboard preview cards */}
        <motion.div
          variants={cards}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3 sm:gap-4"
        >
          <motion.div
            variants={cardItem}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-2xl border border-[#1E1F25] bg-[#111217]/90 p-4 shadow-xl backdrop-blur sm:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Total PnL
            </p>
            <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              $4,320
            </p>
            <p className="mt-1 text-sm font-medium text-[#22C55E]">+8.3%</p>
          </motion.div>

          <motion.div
            variants={cardItem}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="rounded-2xl border border-[#1E1F25] bg-[#111217]/90 p-4 shadow-xl backdrop-blur sm:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Win Rate
            </p>
            <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              58%
            </p>
          </motion.div>

          <motion.div
            variants={cardItem}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="rounded-2xl border border-[#1E1F25] bg-[#111217]/90 p-4 shadow-xl backdrop-blur sm:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Profit Factor
            </p>
            <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              2.1
            </p>
          </motion.div>

          <motion.div
            variants={cardItem}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            className="col-span-2 rounded-2xl border border-[#1E1F25] bg-[#111217]/90 p-4 shadow-xl backdrop-blur sm:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Equity Curve
            </p>
            <div className="mt-3 h-24 w-full sm:h-28">
              <svg
                viewBox="0 0 200 100"
                className="h-full w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="equity-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop stopColor="#6366F1" stopOpacity="0.3" />
                    <stop offset="1" stopColor="#A855F7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${equityPoints} L 200,100 L 0,100 Z`}
                  fill="url(#equity-fill)"
                />
                <path
                  d="M 0,100 L 25,80 L 50,60 L 75,45 L 100,20 L 125,35 L 150,50 L 175,65 L 200,40"
                  stroke="url(#equity-stroke)"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="equity-stroke" x1="0" y1="0" x2="1" y2="0">
                    <stop stopColor="#6366F1" />
                    <stop offset="1" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
