import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 py-10">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primaryFg">
            TP
          </span>
          <span>TradePilot</span>
        </Link>
        {children}
      </div>
    </div>
  );
}

