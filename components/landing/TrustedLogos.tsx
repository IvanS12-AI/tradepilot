"use client";

import { motion } from "framer-motion";

const logos = [
  { name: "Y Combinator", slug: "yc" },
  { name: "Stripe", slug: "stripe" },
  { name: "Vercel", slug: "vercel" },
  { name: "Persona", slug: "persona" },
  { name: "CodieOne", slug: "codieone" },
];

export function TrustedLogos() {
  return (
    <section className="border-t border-[#1E1F25] bg-[#0B0B0F] px-4 py-12 sm:px-6 lg:px-8">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mb-8 text-center text-sm font-medium uppercase tracking-wider text-[#6B7280]"
      >
        Trusted by teams at
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-10 sm:gap-14"
      >
        {logos.map((logo) => (
          <div
            key={logo.slug}
            className="flex h-8 items-center text-lg font-semibold text-white/60 transition hover:text-white/90"
          >
            {logo.name}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
