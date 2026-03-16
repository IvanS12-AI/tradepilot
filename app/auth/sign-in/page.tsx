import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/client";

export default async function SignInPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");
  redirect("/login");
}
