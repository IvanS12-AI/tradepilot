import Link from "next/link";
import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirectTo?: string }>;
}) {
  const { error, redirectTo } = await searchParams;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft-xl">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Log in</h1>
        <p className="text-sm text-mutedFg">
          Sign in to access your TradePilot dashboard.
        </p>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <form action={loginAction} className="mt-6 space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo ?? "/dashboard"} />
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <button
          type="submit"
          className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primaryFg hover:opacity-90"
        >
          Log in
        </button>
      </form>

      <p className="mt-6 text-sm text-mutedFg">
        Don’t have an account?{" "}
        <Link className="text-fg underline underline-offset-4" href="/signup">
          Sign up
        </Link>
      </p>
    </div>
  );
}

