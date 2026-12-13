import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  TOWNSHIPS,
  PROPERTIES,
  getDefaultUnitsForProperty,
} from "../lib/portal-data.ts";

const FEATURED_SLUGS = new Set([
  "the-florence",
  "the-albany",
  "arcovia-palazzo",
  "arden-botanical-village",
]);

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found. Copy .env.example to .env.local first.");
  }
  const env = { ...process.env };
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) env[key] = val;
  }
  return env;
}

async function ensureUser(admin, { email, password, metadata, role }) {
  const { data: listData, error: listErr } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listErr) throw new Error(`Auth listUsers failed: ${listErr.message}`);

  const existing = (listData?.users ?? []).find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );

  let userId = existing?.id;
  let generatedPassword = null;

  if (!userId) {
    const resolvedPassword =
      password || `${crypto.randomBytes(10).toString("base64url")}!9`;
    if (!password) generatedPassword = resolvedPassword;

    const { data: created, error: createErr } =
      await admin.auth.admin.createUser({
        email,
        password: resolvedPassword,
        email_confirm: true,
        user_metadata: metadata,
      });
    if (createErr || !created.user) {
      throw new Error(`createUser(${email}) failed: ${createErr?.message}`);
    }
    userId = created.user.id;
  } else if (password) {
    const { error: updErr } = await admin.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
    });
    if (updErr) {
      throw new Error(`updateUserById(${email}) failed: ${updErr.message}`);
    }
  }

  // Ensure profile exists and holds the target role (service_role bypasses buyer escalation guard).
  const { error: profErr } = await admin.from("profiles").upsert(
    {
      id: userId,
      email,
      first_name: metadata.first_name,
      last_name: metadata.last_name,
      mobile: metadata.mobile,
      role,
      preferred_location: metadata.preferred_location ?? "",
      property_purpose: metadata.property_purpose ?? "",
      interests: metadata.interests ?? [],
      wants_updates: Boolean(metadata.wants_updates),
    },
    { onConflict: "id" }
  );
  if (profErr) throw new Error(`Profile upsert(${email}) failed: ${profErr.message}`);

  return {
    userId,
    created: !existing,
    generatedPassword: generatedPassword ?? (password ? "(from env)" : "(existing unchanged)"),
  };
}

async function main() {
  const env = loadEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url?.startsWith("https://")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing or invalid in .env.local.");
  }
  if (!serviceRoleKey || serviceRoleKey.startsWith("your_service_role_key")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing or still contains a placeholder prefix.");
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Preflight check for 001_schema.sql and 003_storage_realtime.sql
  for (const table of [
    "townships",
    "properties",
    "units",
    "profiles",
    "saved_properties",
    "viewing_requests",
    "support_threads",
    "support_messages",
  ]) {
    const { error } = await admin.from(table).select("*").limit(1);
    if (error) {
      throw new Error(
        `Missing table public.${table} (${error.message}). Run supabase/migrations/001_schema.sql in Supabase SQL Editor first.`
      );
    }
  }

  const { data: buckets, error: bucketErr } = await admin.storage.listBuckets();
  if (bucketErr) throw new Error(`Storage check failed: ${bucketErr.message}`);
  const bucketNames = new Set((buckets ?? []).map((b) => b.name));
  for (const required of ["payment-proofs", "support-attachments"]) {
    if (!bucketNames.has(required)) {
      throw new Error(
        `Missing storage bucket "${required}". Run supabase/migrations/003_storage_realtime.sql in Supabase SQL Editor first.`
      );
    }
  }

  // 2. Seed Townships (13)
  const townshipRows = TOWNSHIPS.map((t) => ({
    slug: t.slug,
    name: t.name,
    location: t.location,
    region: t.region,
    subtitle: t.subtitle,
    description: t.description,
    address: t.address,
    community_type: t.communityType,
    lifestyle_tag: t.lifestyleTag,
    residences_count: t.residencesCount,
    image: t.image,
    dashboard_image: t.dashboardImage,
    bento_image: t.bentoImage,
    hero_image: t.heroImage,
    about_text: t.aboutText,
    collection: t.collection,
  }));
  const { error: townErr } = await admin
    .from("townships")
    .upsert(townshipRows, { onConflict: "slug" });
  if (townErr) throw new Error(`Township upsert failed: ${townErr.message}`);

  // 3. Seed Properties (14)
  const propertyRows = PROPERTIES.map((p) => ({
    slug: p.slug,
    township_slug: p.townshipSlug,
    name: p.name,
    location: p.location,
    city_tag: p.cityTag,
    developer: p.developer,
    type: p.type,
    status: p.status,
    badge: p.badge,
    units_range: p.unitsRange,
    area_range: p.areaRange,
    highlight: p.highlight,
    starting_price: p.startingPrice,
    starting_price_value: p.startingPriceValue,
    description: p.description,
    overview_paragraphs: p.overviewParagraphs,
    location_summary: p.locationSummary,
    image: p.image,
    catalog_image: p.catalogImage,
    hero_image: p.heroImage,
    summary_image: p.summaryImage,
    amenities: p.amenities,
    is_featured: FEATURED_SLUGS.has(p.slug),
  }));
  const { error: propErr } = await admin
    .from("properties")
    .upsert(propertyRows, { onConflict: "slug" });
  if (propErr) throw new Error(`Property upsert failed: ${propErr.message}`);

  // 4. Seed Units (280) without overwriting live Reserved/Sold locks
  const unitRows = PROPERTIES.flatMap((p) =>
    getDefaultUnitsForProperty(p).map((u) => ({
      property_slug: p.slug,
      unit_code: u.id,
      section_label: u.floor,
      unit_type: u.type,
      area_sqm: u.areaSqm,
      price_numeric: u.priceNumeric,
      orientation: u.orientation,
      status: u.status,
    }))
  );
  const { error: unitErr } = await admin
    .from("units")
    .upsert(unitRows, { onConflict: "property_slug,unit_code", ignoreDuplicates: true });
  if (unitErr) throw new Error(`Unit seed failed: ${unitErr.message}`);

  // 5. Seed Pre-Confirmed Admin & Demo Buyer accounts
  const adminEmail = env.SEED_ADMIN_EMAIL || "admin@megaworld-portal.test";
  const buyerEmail = env.SEED_BUYER_EMAIL || "buyer@megaworld-portal.test";

  const adminAcct = await ensureUser(admin, {
    email: adminEmail,
    password: env.SEED_ADMIN_PASSWORD,
    role: "admin",
    metadata: {
      first_name: "Maria",
      last_name: "Santos",
      mobile: "+63 9178886342",
      preferred_location: "Metro Manila",
      property_purpose: "Administration",
      interests: ["Condominium", "House & Lot", "Commercial"],
      wants_updates: true,
    },
  });

  const buyerAcct = await ensureUser(admin, {
    email: buyerEmail,
    password: env.SEED_BUYER_PASSWORD,
    role: "buyer",
    metadata: {
      first_name: "Juan",
      last_name: "Dela Cruz",
      mobile: "+63 9171234567",
      preferred_location: "Metro Manila",
      property_purpose: "Primary Residence",
      interests: ["Condominium", "House & Lot"],
      wants_updates: true,
    },
  });

  // 6. Seed Demo Buyer saved favorites, upcoming viewing request & support thread
  const { error: saveErr } = await admin.from("saved_properties").upsert(
    [
      { user_id: buyerAcct.userId, property_slug: "the-albany" },
      { user_id: buyerAcct.userId, property_slug: "arden-botanical-village" },
    ],
    { onConflict: "user_id,property_slug", ignoreDuplicates: true }
  );
  if (saveErr) throw new Error(`Saved properties seed failed: ${saveErr.message}`);

  const { data: existingViewings } = await admin
    .from("viewing_requests")
    .select("id")
    .eq("user_id", buyerAcct.userId)
    .limit(1);

  if (!existingViewings || existingViewings.length === 0) {
    const upcomingDate = new Date(Date.now() + 86_400_000 * 5)
      .toISOString()
      .slice(0, 10);
    const { error: viewErr } = await admin.from("viewing_requests").insert({
      user_id: buyerAcct.userId,
      property_slug: "arden-botanical-village",
      preferred_date: upcomingDate,
      preferred_time: "02:00 PM",
      notes: "Interested in corner lot availability near the central botanical park.",
      status: "Pending",
    });
    if (viewErr) throw new Error(`Viewing seed failed: ${viewErr.message}`);
  }

  const { data: existingThreads } = await admin
    .from("support_threads")
    .select("id")
    .eq("user_id", buyerAcct.userId)
    .limit(1);

  if (!existingThreads || existingThreads.length === 0) {
    const { data: thread, error: thErr } = await admin
      .from("support_threads")
      .insert({
        user_id: buyerAcct.userId,
        property_slug: "the-albany",
        subject: "Property Consultation",
        status: "Open",
      })
      .select("id")
      .single();
    if (thErr) throw new Error(`Support thread seed failed: ${thErr.message}`);

    const { error: msgErr } = await admin.from("support_messages").insert([
      {
        thread_id: thread.id,
        sender_id: adminAcct.userId,
        sender_role: "agent",
        sender_name: "Maria Santos",
        body: "Welcome to Megaworld Concierge. Let us know if you need sample computations or private viewing schedules for The Albany or Arden Botanical Village.",
      },
      {
        thread_id: thread.id,
        sender_id: buyerAcct.userId,
        sender_role: "buyer",
        sender_name: "Juan Dela Cruz",
        body: "Hello! Could you share available corner lots in Phase 1 of Arden Botanical Village?",
      },
    ]);
    if (msgErr) throw new Error(`Support messages seed failed: ${msgErr.message}`);
  }

  // 7. Verified row count summary
  const summaryTables = [
    "townships",
    "properties",
    "units",
    "profiles",
    "saved_properties",
    "viewing_requests",
    "support_threads",
    "support_messages",
  ];
  const counts = {};
  for (const t of summaryTables) {
    const { count } = await admin.from(t).select("*", { count: "exact", head: true });
    counts[t] = count;
  }

  console.log("SEED_COMPLETE");
  console.log("COUNTS:", JSON.stringify(counts));
  console.log("BUCKETS:", JSON.stringify([...bucketNames]));
  console.log(`ADMIN_ACCOUNT: ${adminEmail} password=${adminAcct.generatedPassword}`);
  console.log(`BUYER_ACCOUNT: ${buyerEmail} password=${buyerAcct.generatedPassword}`);
}

main().catch((err) => {
  console.error("SEED_ERROR:", err.message);
  process.exit(1);
});
