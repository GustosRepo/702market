import "server-only";
import defaults from "@/data/market-locations.json";
import { hasSupabaseEnv } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import type { MarketLocation } from "@/lib/market-locations";

export async function getMarketLocations(): Promise<MarketLocation[]> {
  if (!hasSupabaseEnv()) return defaults;
  const supabase = await createClient();
  const { data, error } = await supabase.from("market_locations")
    .select("id, name, tagline, description, image, aliases").order("sort_order");
  if (error?.code === "PGRST205") return defaults;
  if (error) throw new Error(error.message);
  return data;
}
