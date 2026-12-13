import test from "node:test";
import assert from "node:assert/strict";
import { PROPERTIES, getInventoryItems } from "./portal-data.ts";
import {
  DEFAULT_PORTAL_SETTINGS,
  canAccessAdminPath,
  isAdminOnlyPath,
  mapPortalSettingsRow,
  mapPropertyRow,
  mergeInventoryWithOverrides,
  resolveThreadAssignee,
} from "./catalog-helpers.ts";

test("canAccessAdminPath enforces strict RBAC across customer, agent, and admin roles", () => {
  assert.equal(canAccessAdminPath(null, true, "/admin").allowed, false);
  assert.equal(
    canAccessAdminPath(null, true, "/admin/inquiries").redirectTo,
    "/sign-in?next=%2Fadmin%2Finquiries"
  );

  assert.deepEqual(canAccessAdminPath("customer", true, "/admin"), {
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
});

test("resolveThreadAssignee routes to online active default agent or falls back to Unassigned", () => {
  const agents = [
    { id: "a1", online: true, isActive: true },
    { id: "a2", online: false, isActive: true },
    { id: "a3", online: true, isActive: false },
  ];
  assert.equal(resolveThreadAssignee("a1", agents), "a1");
  assert.equal(resolveThreadAssignee("a2", agents), null);
  assert.equal(resolveThreadAssignee("a3", agents), null);
  assert.equal(resolveThreadAssignee(null, agents), null);
});

test("mergeInventoryWithOverrides and mappers apply live DB edits over static baseline", () => {
  const florence = PROPERTIES[0];
  const merged = mergeInventoryWithOverrides(
    getInventoryItems("08", florence),
    florence.slug,
    "08",
    [
    {
      property_slug: florence.slug,
      unit_code: "08-03",
      group_id: "08",
      group_prefix: "Floor",
      group_label: "Floor 08",
      unit_type: "2 Bedroom Corner",
      area_sqm: 82,
      price_numeric: 18_500_000,
      orientation: "Park View",
      status: "Sold",
    },
  ]);

  const updated = merged.find((u) => u.id === "08-03");
  assert.ok(updated);
  assert.equal(updated.status, "Sold");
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
