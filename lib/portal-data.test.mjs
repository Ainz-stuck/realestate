import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  FLOOR_08_UNITS,
  PROPERTIES,
  TOWNSHIPS,
  calculateFinancing,
  formatPeso,
  getDefaultUnitsForProperty,
  getSectionTitle,
  getUnitsForFloor,
  normalizePhilippineMobile,
  parsePaymentAmount,
} from "./portal-data.ts";

test("calculateFinancing computes accurate 20% downpayment and 20-year amortization", () => {
  const f = calculateFinancing(15_600_000);
  assert.equal(f.propertyPrice, 15_600_000);
  assert.equal(f.downpayment, 3_120_000);
  assert.equal(f.principal, 12_480_000);
  assert.equal(f.termMonths, 240);
  assert.equal(f.monthlyPayment, 82_362);
  assert.equal(f.totalLoanPayments, f.monthlyPayment * 240);
  assert.equal(f.totalInterest, f.totalLoanPayments - f.principal);
  assert.equal(f.totalOutlay, f.downpayment + f.totalLoanPayments);

  const zero = calculateFinancing(-500);
  assert.equal(zero.propertyPrice, 0);
  assert.equal(zero.monthlyPayment, 0);
  assert.equal(zero.totalOutlay, 0);
});

test("getUnitsForFloor and formatPeso produce valid floor matrices and Peso strings", () => {
  assert.equal(getUnitsForFloor("08"), FLOOR_08_UNITS);
  const floor12 = getUnitsForFloor("12");
  assert.equal(floor12.length, 12);
  assert.equal(floor12[0].id, "12-01");
  assert.ok(floor12[0].priceNumeric > FLOOR_08_UNITS[0].priceNumeric);
  assert.equal(formatPeso(15_600_000), "₱15,600,000");
});

test("catalog slugs and referenced local assets all resolve cleanly", () => {
  const townSlugs = new Set(TOWNSHIPS.map((t) => t.slug));
  const propSlugs = new Set(PROPERTIES.map((p) => p.slug));

  for (const prop of PROPERTIES) {
    assert.ok(
      townSlugs.has(prop.townshipSlug),
      `Property ${prop.slug} points to missing township ${prop.townshipSlug}`
    );
    for (const img of [
      prop.image,
      prop.catalogImage,
      prop.heroImage,
      prop.summaryImage,
      prop.reviewImage,
      prop.confirmImage,
    ]) {
      const fullPath = path.join(process.cwd(), "public", img.replace(/^\//, ""));
      assert.ok(fs.existsSync(fullPath), `Missing property asset: ${img}`);
    }
  }

  for (const town of TOWNSHIPS) {
    for (const img of [town.image, town.dashboardImage, town.bentoImage, town.heroImage]) {
      const fullPath = path.join(process.cwd(), "public", img.replace(/^\//, ""));
      assert.ok(fs.existsSync(fullPath), `Missing township asset: ${img}`);
    }
    for (const item of town.collection) {
      assert.ok(
        propSlugs.has(item.propertySlug),
        `Township ${town.slug} collection ${item.name} points to missing property ${item.propertySlug}`
      );
      const fullPath = path.join(
        process.cwd(),
        "public",
        item.image.replace(/^\//, "")
      );
      assert.ok(fs.existsSync(fullPath), `Missing collection asset: ${item.image}`);
    }
  }
});

test("parsePaymentAmount and normalizePhilippineMobile handle user inputs accurately", () => {
  assert.equal(parsePaymentAmount("100,000"), 100_000);
  assert.equal(parsePaymentAmount("₱ 82,362.50"), 82_362.5);
  assert.equal(parsePaymentAmount("0"), null);
  assert.equal(parsePaymentAmount("-100"), null);
  assert.equal(parsePaymentAmount("abc"), null);

  assert.equal(normalizePhilippineMobile("09171234567"), "+63 9171234567");
  assert.equal(normalizePhilippineMobile("+63 9171234567"), "+63 9171234567");
  assert.equal(normalizePhilippineMobile("   "), "");
});

test("getDefaultUnitsForProperty tailors inventory per property type", () => {
  const condo = PROPERTIES.find((p) => p.type === "Condominium");
  const houseLot = PROPERTIES.find((p) => p.type === "House & Lot");
  const commercial = PROPERTIES.find((p) => p.type === "Commercial");
  assert.ok(condo && houseLot && commercial);

  assert.equal(getSectionTitle(condo.type), "Floor");
  assert.equal(getSectionTitle(houseLot.type), "Phase");
  assert.equal(getSectionTitle(commercial.type), "Level");

  const hlUnits = getDefaultUnitsForProperty(houseLot);
  assert.ok(hlUnits.every((u) => u.floor.startsWith("Phase ")));
  assert.ok(hlUnits.some((u) => u.status === "Available"));

  const comUnits = getDefaultUnitsForProperty(commercial);
  assert.ok(comUnits.every((u) => ["GF", "05F", "10F"].includes(u.floor)));
});

test("supabase migration files exist and contain core schema, seed, and storage definitions", () => {
  const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
  const schemaPath = path.join(migrationsDir, "001_schema.sql");
  const seedPath = path.join(migrationsDir, "002_seed.sql");
  const storagePath = path.join(migrationsDir, "003_storage_realtime.sql");

  assert.ok(fs.existsSync(schemaPath), "Missing 001_schema.sql");
  assert.ok(fs.existsSync(seedPath), "Missing 002_seed.sql");
  assert.ok(fs.existsSync(storagePath), "Missing 003_storage_realtime.sql");

  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  for (const symbol of [
    "create_reservation_atomic",
    "cancel_reservation_atomic",
    "review_payment_atomic",
    "prevent_client_role_escalation",
    "is_staff",
  ]) {
    assert.ok(schemaSql.includes(symbol), `Missing SQL symbol: ${symbol}`);
  }

  const seedSql = fs.readFileSync(seedPath, "utf8");
  assert.ok(seedSql.includes("insert into public.townships"), "Missing seeded townships");
  assert.ok(seedSql.includes("insert into public.properties"), "Missing seeded properties");
  assert.ok(seedSql.includes("insert into public.units"), "Missing seeded units");

  const storageSql = fs.readFileSync(storagePath, "utf8");
  assert.ok(storageSql.includes("payment-proofs"), "Missing payment-proofs bucket");
  assert.ok(storageSql.includes("support-attachments"), "Missing support-attachments bucket");
  assert.ok(storageSql.includes("support_messages"), "Missing realtime publication for support_messages");
});

test("supabase seed script reuses portal-data exports cleanly", () => {
  const seedScriptPath = path.join(process.cwd(), "scripts", "seed-supabase.mjs");
  assert.ok(fs.existsSync(seedScriptPath), "Missing scripts/seed-supabase.mjs");
  const scriptSrc = fs.readFileSync(seedScriptPath, "utf8");
  assert.ok(scriptSrc.includes("../lib/portal-data.ts"));
  assert.ok(scriptSrc.includes("getDefaultUnitsForProperty"));
  assert.ok(scriptSrc.includes("createClient"));
});
