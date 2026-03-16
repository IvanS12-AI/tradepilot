import Link from "next/link";
import { signupAction } from "./actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft-xl">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Create account</h1>
        <p className="text-sm text-mutedFg">
          Start tracking trades and performance in minutes.
        </p>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <form action={signupAction} className="mt-6 space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="fullName">
            Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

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
            minLength={8}
            autoComplete="new-password"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-mutedFg">Minimum 8 characters.</p>
        </div>

        <button
          type="submit"
          className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primaryFg hover:opacity-90"
        >
          Sign up
        </button>
      </form>

      <p className="mt-6 text-sm text-mutedFg">
        Already have an account?{" "}
        <Link className="text-fg underline underline-offset-4" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}

