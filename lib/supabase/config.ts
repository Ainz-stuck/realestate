export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  const isValidUrl = url.startsWith("https://") && !url.includes("YOUR_PROJECT_REF");
  const isValidKey =
    publishableKey.length > 20 && !publishableKey.includes("YOUR_KEY");

  return {
    url,
    publishableKey,
    configured: isValidUrl && isValidKey,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}
