import { createServerSupabaseClient } from "@/lib/supabase/client";

export type StrategyRow = {
  id: string;
  name: string;
  description: string | null;
  session: "Asia" | "London" | "New York" | null;
  risk: number | null;
  rules: unknown | null;
  created_at: string;
};

export async function listStrategies() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("strategies")
    .select("id, name, description, session, risk, rules, created_at")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as StrategyRow[];
}

export async function createStrategy(input: {
  name: string;
  description: string | null;
  session: "Asia" | "London" | "New York" | null;
  risk: number | null;
  rules: unknown | null;
}) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("strategies")
    .insert({
      name: input.name,
      description: input.description,
      session: input.session,
      risk: input.risk,
      rules: input.rules,
    })
    .select("id")
    .single();

  if (error) throw error;
  return data as { id: string };
}


