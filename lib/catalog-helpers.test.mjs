import test from "node:test";
import assert from "node:assert/strict";
import {
  STAFF_ROSTER,
  generateStrongPassword,
  provisionStaff,
} from "../scripts/provision-staff.mjs";
import {
  PROPERTIES,
  buildStarterUnitsForProperty,
  getInventoryItems,
} from "./portal-data.ts";
import {
  DEFAULT_PORTAL_SETTINGS,
  canAccessAdminPath,
  canModifyAdminAccount,
  evaluateMissingSupabaseProxy,
  evaluateStaffProfile,
  getUploadExtension,
  isAdminOnlyPath,
  isStrongPassword,
  mapBuyerPaymentRow,
  mapBuyerReservationRow,
  mapPortalSettingsRow,
  mapPropertyRow,
  mergeInventoryWithOverrides,
  resolveActiveReservation,
  resolvePropertyName,
  resolveThreadAssignee,
  sanitizeNextPath,
  validateAttachmentMeta,
  validateStorageAccess,
  validateUploadMeta,
} from "./catalog-helpers.ts";

test("canAccessAdminPath enforces strict RBAC across buyer, agent, and admin roles", () => {
  assert.equal(canAccessAdminPath(null, true, "/admin").allowed, false);
  assert.equal(
    canAccessAdminPath(null, true, "/admin/inquiries").redirectTo,
    "/sign-in?next=%2Fadmin%2Finquiries"
  );

  assert.deepEqual(canAccessAdminPath("buyer", true, "/admin"), {
    allowed: false,
    redirectTo: "/dashboard",
  });
  assert.deepEqual(canAccessAdminPath("admin", false, "/admin"), {
    allowed: false,
    redirectTo: "/dashboard",
  });

  // Agent can access shared desk routes but not Admin-only control routes
  assert.equal(canAccessAdminPath("agent", true, "/admin").allowed, true);
  assert.equal(canAccessAdminPath("agent", true, "/admin/inquiries").allowed, true);
  assert.equal(canAccessAdminPath("agent", true, "/admin/viewings").allowed, true);
  assert.equal(canAccessAdminPath("agent", true, "/admin/reservations").allowed, true);

  assert.equal(isAdminOnlyPath("/admin/settings"), true);
  assert.equal(isAdminOnlyPath("/admin/users"), true);
  assert.equal(isAdminOnlyPath("/admin/properties"), true);
  assert.deepEqual(canAccessAdminPath("agent", true, "/admin/settings"), {
    allowed: false,
    redirectTo: "/admin",
  });

  // Admin has access everywhere
  assert.equal(canAccessAdminPath("admin", true, "/admin/settings").allowed, true);
  assert.equal(canAccessAdminPath("admin", true, "/admin/users").allowed, true);

  // Missing Supabase config fails closed on /admin and /api/admin/* while keeping public routes open
  assert.deepEqual(evaluateMissingSupabaseProxy("/admin"), {
    action: "redirect",
    to: "/sign-in?error=config_missing",
  });
  assert.deepEqual(evaluateMissingSupabaseProxy("/admin/payments"), {
    action: "redirect",
    to: "/sign-in?error=config_missing",
  });
  assert.deepEqual(evaluateMissingSupabaseProxy("/api/admin/overview"), {
    action: "json_503",
  });
  assert.deepEqual(evaluateMissingSupabaseProxy("/"), { action: "next" });
  assert.deepEqual(evaluateMissingSupabaseProxy("/properties"), { action: "next" });
});

test("resolveThreadAssignee prioritizes online default agent, then least-busy online agent", () => {
  const agents = [
    { id: "a1", online: true, isActive: true, openCount: 4 },
    { id: "a2", online: false, isActive: true, openCount: 0 },
    { id: "a3", online: true, isActive: false, openCount: 0 },
    { id: "a4", online: true, isActive: true, openCount: 1 },
  ];
  assert.equal(resolveThreadAssignee("a1", agents), "a1");
  // Default agent offline or inactive -> automatically routes to least-busy online agent (a4)
  assert.equal(resolveThreadAssignee("a2", agents), "a4");
  assert.equal(resolveThreadAssignee("a3", agents), "a4");
  assert.equal(resolveThreadAssignee(null, agents), "a4");
  // Zero online active agents -> returns null
  assert.equal(resolveThreadAssignee("a2", [{ id: "a2", online: false, isActive: true }]), null);
});

test("mergeInventoryWithOverrides and mappers apply live DB edits over static baseline", () => {
  const florence = PROPERTIES[0];
  const merged = mergeInventoryWithOverrides(
    getInventoryItems("08", florence),
    florence.slug,
    "08",
    [
      {
        id: "11111111-1111-1111-1111-111111111111",
        property_slug: florence.slug,
        unit_code: "08-03",
        section_label: "08",
        unit_type: "2 Bedroom Corner",
        area_sqm: 82,
        price_numeric: 18_500_000,
        orientation: "Park View",
        status: "Reserved",
      },
    ],
    "08"
  );

  const updated = merged.find((u) => u.id === "08-03");
  assert.ok(updated);
  assert.equal(updated.uuid, "11111111-1111-1111-1111-111111111111");
  assert.equal(updated.status, "Reserved");
  assert.equal(updated.priceNumeric, 18_500_000);
  assert.equal(updated.type, "2 Bedroom Corner");

  const mappedProp = mapPropertyRow(
    {
      slug: "custom-tower",
      name: "Custom Tower",
      location: "BGC · Taguig City",
      city_tag: "Taguig City",
      township_slug: "uptown-bonifacio",
      type: "Condominium",
      status: "Newly Launched",
      starting_price: "₱22.0M",
      starting_price_value: 22,
    },
    PROPERTIES
  );
  assert.equal(mappedProp.name, "Custom Tower");
  assert.equal(mappedProp.status, "Newly Launched");

  const mappedSettings = mapPortalSettingsRow({
    announcement_enabled: true,
    announcement_text: "Open House Weekend",
    reservation_fee: 150000,
  });
  assert.equal(mappedSettings.announcementEnabled, true);
  assert.equal(mappedSettings.reservationFee, 150000);
  assert.equal(
    mappedSettings.defaultDownpaymentPct,
    DEFAULT_PORTAL_SETTINGS.defaultDownpaymentPct
  );
});

test("sanitizeNextPath blocks open redirects and protocol-relative URLs", () => {
  assert.equal(sanitizeNextPath("/admin/inquiries"), "/admin/inquiries");
  assert.equal(sanitizeNextPath("//evil.com/phish"), "/dashboard");
  assert.equal(sanitizeNextPath("https://evil.com"), "/dashboard");
  assert.equal(sanitizeNextPath("/\\evil.com"), "/dashboard");
  assert.equal(sanitizeNextPath(null, "/admin"), "/admin");
});

test("validateUploadMeta enforces image MIME types and 5 MB limit", () => {
  assert.equal(validateUploadMeta("image/webp", 500_000).ok, true);
  assert.equal(validateUploadMeta("image/svg+xml", 1024).ok, false);
  assert.equal(validateUploadMeta("image/png", 0).ok, false);
  assert.equal(validateUploadMeta("image/jpeg", 6 * 1024 * 1024).ok, false);
});

test("canModifyAdminAccount prevents locking out the last active admin", () => {
  assert.equal(
    canModifyAdminAccount({
      targetId: "admin-1",
      actorId: "admin-1",
      nextRole: "agent",
      activeAdminCount: 1,
    }).allowed,
    false
  );
  assert.equal(
    canModifyAdminAccount({
      targetId: "admin-1",
      actorId: "admin-1",
      nextActive: false,
      activeAdminCount: 1,
    }).allowed,
    false
  );
  assert.equal(
    canModifyAdminAccount({
      targetId: "admin-1",
      actorId: "admin-1",
      nextRole: "agent",
      activeAdminCount: 2,
    }).allowed,
    true
  );
});

test("validateStorageAccess enforces private bucket ownership and blocks traversal", () => {
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-1/receipt.pdf",
      userId: "buyer-1",
      role: "buyer",
      isActive: true,
    }).allowed,
    true
  );
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-2/receipt.pdf",
      userId: "buyer-1",
      role: "buyer",
      isActive: true,
    }).allowed,
    false
  );
  assert.equal(
    validateStorageAccess({
      bucket: "support-attachments",
      path: "buyer-2/plan.pdf",
      userId: "agent-1",
      role: "agent",
      isActive: true,
    }).allowed,
    true
  );
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-1/../buyer-2/receipt.pdf",
      userId: "buyer-1",
      role: "buyer",
      isActive: true,
    }).allowed,
    false
  );
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-1/receipt.pdf",
      userId: "buyer-1",
      role: "buyer",
      isActive: false,
    }).allowed,
    false
  );
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-2/receipt.pdf",
      userId: "agent-1",
      role: "agent",
      isActive: true,
    }).allowed,
    false
  );
  assert.equal(
    validateStorageAccess({
      bucket: "payment-proofs",
      path: "buyer-2/receipt.pdf",
      userId: "admin-1",
      role: "admin",
      isActive: true,
    }).allowed,
    true
  );
  assert.equal(
    validateStorageAccess({
      bucket: "portal-media",
      path: "catalog/photo.webp",
      userId: "admin-1",
      role: "admin",
      isActive: true,
    }).allowed,
    false
  );
});

test("evaluateStaffProfile, upload extensions, attachment validation, and property name resolution enforce rules", () => {
  assert.deepEqual(evaluateStaffProfile({ role: "admin", is_active: true }, ["admin"]), {
    ok: true,
    role: "admin",
  });
  assert.equal(evaluateStaffProfile({ role: "agent", is_active: true }, ["admin"]).ok, false);
  assert.equal(evaluateStaffProfile({ role: "admin", is_active: false }, ["admin"]).ok, false);
  assert.equal(evaluateStaffProfile({ role: "buyer", is_active: true }, ["admin", "agent"]).ok, false);
  assert.equal(evaluateStaffProfile(null, ["admin", "agent"]).ok, false);

  assert.equal(getUploadExtension("image/jpeg"), "jpg");
  assert.equal(getUploadExtension("image/png"), "png");
  assert.equal(getUploadExtension("image/svg+xml"), "webp");

  assert.equal(validateAttachmentMeta("application/pdf", 9 * 1024 * 1024).ok, true);
  assert.equal(validateAttachmentMeta("text/html", 1024).ok, false);
  assert.equal(validateAttachmentMeta("image/png", 11 * 1024 * 1024).ok, false);

  assert.equal(resolvePropertyName(PROPERTIES, PROPERTIES[0].slug), PROPERTIES[0].name);
  assert.equal(resolvePropertyName(PROPERTIES, "unknown-slug"), "unknown-slug");

  const condoStarter = buildStarterUnitsForProperty(PROPERTIES[0]);
  assert.ok(condoStarter.length >= 12);
  assert.equal(condoStarter[0].property_slug, PROPERTIES[0].slug);
  assert.ok(condoStarter[0].price_numeric > 0);
});

test("buyer hub password validator and row mappers normalize fields safely", () => {
  assert.equal(isStrongPassword("Weak12"), false);
  assert.equal(isStrongPassword("NoNumbers!"), false);
  assert.equal(isStrongPassword("NoSymbol12"), false);
  assert.equal(isStrongPassword("Megaworld#1"), true);

  const resItem = mapBuyerReservationRow({
    id: "res-1",
    reference_no: "MW-2026-0091",
    property_slug: PROPERTIES[0].slug,
    units: { unit_code: "08-05", unit_type: "2BR", area_sqm: 72, orientation: "East" },
    preferred_date: "2026-10-01",
    payment_option: "Bank Financing",
    status: "Confirmed",
    created_at: "2026-09-10T04:00:00Z",
  });
  assert.equal(resItem.id, "res-1");
  assert.equal(resItem.propertySlug, PROPERTIES[0].slug);
  assert.equal(resItem.unitCode, "08-05");
  assert.equal(resItem.status, "Confirmed");

  const payItem = mapBuyerPaymentRow({
    id: "pay-1",
    reservation_id: "res-1",
    reference_no: "MW-PAY-1234",
    method: "Bank Transfer",
    amount: 120000,
    submitted_at: "2026-09-10T04:05:00Z",
    status: "Verified",
    proof_path: "buyer-1/slip.pdf",
    admin_notes: "Cleared by treasury",
  });
  assert.equal(payItem.amount, 120000);
  assert.equal(payItem.status, "Verified");
  assert.equal(payItem.submittedAt, "2026-09-10T04:05:00Z");
  assert.equal(payItem.adminNotes, "Cleared by treasury");
  assert.equal(payItem.proofPath, "buyer-1/slip.pdf");

  const resCancelled = mapBuyerReservationRow({
    id: "res-cancelled",
    reference_no: "MW-2026-0092",
    property_slug: PROPERTIES[0].slug,
    status: "Cancelled",
  });
  const resSecond = mapBuyerReservationRow({
    id: "res-2",
    reference_no: "MW-2026-0093",
    property_slug: PROPERTIES[1].slug,
    units: { unit_code: "10-02", unit_type: "3BR", area_sqm: 110, orientation: "West" },
    unit_price: 28_500_000,
    status: "Pending Verification",
  });

  const fromQuery = resolveActiveReservation(
    [resCancelled, resItem, resSecond],
    "res-2",
    "res-1"
  );
  assert.equal(fromQuery.eligible.length, 2);
  assert.equal(fromQuery.active?.id, "res-2");

  const fallbackSelected = resolveActiveReservation(
    [resCancelled, resItem, resSecond],
    "res-cancelled",
    "res-1"
  );
  assert.equal(fallbackSelected.active?.id, "res-1");

  const fallbackFirst = resolveActiveReservation(
    [resCancelled, resItem, resSecond],
    null,
    "missing"
  );
  assert.equal(fallbackFirst.active?.id, "res-1");
});

test("STAFF_ROSTER covers 1 admin, 6 agents, all 14 properties, and strong passwords", async () => {
  const admins = STAFF_ROSTER.filter((m) => m.role === "admin");
  const agents = STAFF_ROSTER.filter((m) => m.role === "agent");
  assert.equal(admins.length, 1);
  assert.equal(agents.length, 6);
  assert.equal(new Set(STAFF_ROSTER.map((m) => m.email)).size, 7);

  const assigned = agents.flatMap((a) => a.propertySlugs);
  assert.equal(new Set(assigned).size, assigned.length);
  const catalogSlugs = new Set(PROPERTIES.map((p) => p.slug));
  assert.equal(assigned.length, catalogSlugs.size);
  for (const slug of assigned) {
    assert.ok(catalogSlugs.has(slug), `Unknown property slug in roster: ${slug}`);
  }

  const passwords = STAFF_ROSTER.map(() => generateStrongPassword());
  assert.equal(new Set(passwords).size, 7);
  for (const pw of passwords) {
    assert.equal(pw.length, 16);
    assert.equal(isStrongPassword(pw), true);
  }

  const dry = await provisionStaff({ dryRun: true });
  assert.equal(dry.errors.length, 0);
  assert.equal(dry.results.length, 7);
});
