import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  FLOOR_08_UNITS,
  PROPERTIES,
  TOWNSHIPS,
  calculateFinancing,
  formatDisplayDate,
  formatPeso,
  getDefaultInventoryItem,
  getInventoryGroups,
  getInventoryItems,
  getManilaGreeting,
  getSpecialistReply,
  getUnitsForFloor,
  getUpcomingManilaDateIso,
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

  const custom = calculateFinancing(20_000_000, {
    downpaymentPct: 30,
    termYears: 10,
    annualRatePct: 6,
  });
  assert.equal(custom.downpaymentPct, 30);
  assert.equal(custom.downpayment, 6_000_000);
  assert.equal(custom.principal, 14_000_000);
  assert.equal(custom.termMonths, 120);
  assert.ok(custom.monthlyPayment > 150_000);
});

test("getUnitsForFloor and formatPeso produce valid floor matrices and Peso strings", () => {
  assert.equal(getUnitsForFloor("08"), FLOOR_08_UNITS);
  const floor12 = getUnitsForFloor("12");
  assert.equal(floor12.length, 12);
  assert.equal(floor12[0].id, "12-01");
  assert.ok(floor12[0].priceNumeric > FLOOR_08_UNITS[0].priceNumeric);
  assert.equal(formatPeso(15_600_000), "₱15,600,000");

  const albany = PROPERTIES.find((p) => p.slug === "the-albany");
  assert.ok(albany);
  const albanyUnits = getUnitsForFloor("08", albany);
  assert.equal(albanyUnits[0].priceNumeric, 28_500_000);
  assert.ok(albanyUnits[0].areaSqm > FLOOR_08_UNITS[0].areaSqm);

  const arden = PROPERTIES.find((p) => p.slug === "arden-botanical-village");
  assert.ok(arden);
  const lotGroups = getInventoryGroups(arden);
  assert.equal(lotGroups[0].prefix, "Block");
  const lots = getInventoryItems(lotGroups[0].id, arden);
  assert.ok(lots[0].id.startsWith("B1-L"));
  assert.ok(lots[0].areaSqm >= 280);

  const office = PROPERTIES.find((p) => p.slug === "10-west-campus");
  assert.ok(office);
  const zones = getInventoryGroups(office);
  assert.equal(zones[0].prefix, "Zone");
  const suites = getInventoryItems(zones[0].id, office);
  assert.ok(suites[0].id.startsWith("LZ-S"));

  const reply = getSpecialistReply(arden, getDefaultInventoryItem(arden), "schedule a visit");
  assert.ok(reply.includes(arden.name));
});

test("parsePaymentAmount accepts positive amounts and rejects invalid values", () => {
  assert.equal(parsePaymentAmount("95,000"), 95_000);
  assert.equal(parsePaymentAmount(" 82362.5 "), 82_362.5);
  assert.equal(parsePaymentAmount("-50000"), null);
  assert.equal(parsePaymentAmount("0"), null);
  assert.equal(parsePaymentAmount("abc"), null);
  assert.equal(parsePaymentAmount("   "), null);
  assert.equal(formatDisplayDate("2026-09-12"), "September 12, 2026");
  assert.equal(formatDisplayDate("2026-09-10T04:05:00Z"), "September 10, 2026");
  assert.equal(formatDisplayDate(""), "To be scheduled");
  assert.equal(
    getUpcomingManilaDateIso(7, new Date("2026-05-01T18:00:00Z")),
    "2026-05-09"
  );
  assert.equal(
    getManilaGreeting(new Date("2026-05-01T01:00:00Z")),
    "Good morning"
  );
  assert.equal(
    getManilaGreeting(new Date("2026-05-01T06:00:00Z")),
    "Good afternoon"
  );
  assert.equal(
    getManilaGreeting(new Date("2026-05-01T12:00:00Z")),
    "Good evening"
  );
});

test("catalog slugs and referenced local assets all resolve cleanly", () => {
  const townSlugs = new Set(TOWNSHIPS.map((t) => t.slug));
  const propSlugs = new Set(PROPERTIES.map((p) => p.slug));

  for (const prop of PROPERTIES) {
    assert.ok(!prop.description.includes("—"), `Em-dash in ${prop.slug}`);
    assert.ok(
      townSlugs.has(prop.townshipSlug),
      `Property ${prop.slug} points to missing township ${prop.townshipSlug}`
    );
    for (const img of [
      prop.image,
      prop.catalogImage,
      prop.heroImage,
      prop.summaryImage,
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
