"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizePhilippineMobile, parsePaymentAmount } from "@/lib/portal-data";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function requireAuthClient() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { error: "Supabase is not configured in .env.local yet." as const };
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Please sign in to continue." as const };
  }
  return { supabase, user };
}

async function requireStaffClient() {
  const auth = await requireAuthClient();
  if ("error" in auth) return auth;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("role, first_name, last_name")
    .eq("id", auth.user.id)
    .single();

  if (profile?.role !== "admin" && profile?.role !== "agent") {
    return { error: "Administrator or agent privileges required." as const };
  }
  return {
    ...auth,
    staffName:
      `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() ||
      "Megaworld Specialist",
  };
}

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult<{ needsConfirm?: boolean }>> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured. Copy .env.example to .env.local and add your keys.",
    };
  }

  const email = input.email.trim();
  if (!email || !input.password) {
    return { ok: false, error: "Please enter your email address and password." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: input.password,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: {} };
}

export async function signUpAction(input: {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  preferredLocation: string;
  propertyPurpose: string;
  interests: string[];
  agreedTerms: boolean;
  wantsUpdates: boolean;
}): Promise<ActionResult<{ hasSession: boolean }>> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured. Copy .env.example to .env.local and add your keys.",
    };
  }

  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim();
  const mobile = normalizePhilippineMobile(input.mobile);

  if (!firstName || !lastName || !email || !mobile) {
    return { ok: false, error: "Please complete all required personal fields." };
  }
  if (
    input.password.length < 8 ||
    !/\d/.test(input.password) ||
    !/[^A-Za-z0-9]/.test(input.password)
  ) {
    return {
      ok: false,
      error: "Password must be at least 8 characters with a number and special character.",
    };
  }
  if (input.password !== input.confirmPassword) {
    return { ok: false, error: "Passwords do not match." };
  }
  if (!input.agreedTerms) {
    return { ok: false, error: "Please agree to the Terms & Conditions and Privacy Policy." };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        mobile,
        preferred_location: input.preferredLocation,
        property_purpose: input.propertyPurpose,
        interests: input.interests,
        wants_updates: input.wantsUpdates,
      },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: { hasSession: Boolean(data.session) } };
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/sign-in");
}

export async function toggleSavedPropertyAction(
  propertySlug: string
): Promise<ActionResult<{ saved: boolean }>> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  const { data: existing } = await auth.supabase
    .from("saved_properties")
    .select("property_slug")
    .eq("user_id", auth.user.id)
    .eq("property_slug", propertySlug)
    .maybeSingle();

  if (existing) {
    const { error } = await auth.supabase
      .from("saved_properties")
      .delete()
      .eq("user_id", auth.user.id)
      .eq("property_slug", propertySlug);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/dashboard");
    revalidatePath("/properties");
    return { ok: true, data: { saved: false } };
  }

  const { error } = await auth.supabase.from("saved_properties").insert({
    user_id: auth.user.id,
    property_slug: propertySlug,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  revalidatePath("/properties");
  return { ok: true, data: { saved: true } };
}

export async function createViewingRequestAction(input: {
  propertySlug: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}): Promise<ActionResult<{ id: string }>> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  if (!input.preferredDate || !input.preferredTime) {
    return { ok: false, error: "Please choose your preferred viewing date and time." };
  }

  const { data, error } = await auth.supabase
    .from("viewing_requests")
    .insert({
      user_id: auth.user.id,
      property_slug: input.propertySlug,
      preferred_date: input.preferredDate,
      preferred_time: input.preferredTime,
      notes: input.notes.trim(),
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  return { ok: true, data: { id: String(data.id) } };
}

export async function createReservationAction(input: {
  propertySlug: string;
  unitDbId?: string;
  unitCode?: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  paymentOption: "Cash" | "Bank Financing" | "Installment";
  agreedToTerms: boolean;
}): Promise<ActionResult<{ id: string; referenceNo: string }>> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  if (
    !input.firstName.trim() ||
    !input.lastName.trim() ||
    !input.email.trim() ||
    !input.mobile.trim()
  ) {
    return { ok: false, error: "Please complete all required buyer contact fields." };
  }
  if (!input.agreedToTerms) {
    return { ok: false, error: "Please agree to the reservation terms before submitting." };
  }

  let resolvedUnitId = input.unitDbId?.trim() ?? "";
  if (!resolvedUnitId && input.unitCode) {
    const { data: unitRow } = await auth.supabase
      .from("units")
      .select("id")
      .eq("property_slug", input.propertySlug)
      .eq("unit_code", input.unitCode)
      .maybeSingle();
    if (unitRow?.id) {
      resolvedUnitId = String(unitRow.id);
    }
  }
  if (!resolvedUnitId) {
    return { ok: false, error: "Selected unit could not be resolved. Please reselect an available unit." };
  }

  const { data, error } = await auth.supabase.rpc("create_reservation_atomic", {
    p_property_slug: input.propertySlug,
    p_unit_id: resolvedUnitId,
    p_first_name: input.firstName.trim(),
    p_last_name: input.lastName.trim(),
    p_email: input.email.trim(),
    p_mobile: input.mobile.trim(),
    p_address: input.address.trim(),
    p_preferred_date: input.preferredDate,
    p_preferred_time: input.preferredTime,
    p_payment_option: input.paymentOption,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;
  revalidatePath("/dashboard");
  revalidatePath("/reservations");
  revalidatePath("/reservations/confirmation");
  revalidatePath("/admin");

  return {
    ok: true,
    data: {
      id: String(row.id),
      referenceNo: String(row.reference_no),
    },
  };
}

export async function cancelReservationAction(
  reservationId: string
): Promise<ActionResult> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  const { error } = await auth.supabase.rpc("cancel_reservation_atomic", {
    p_reservation_id: reservationId,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  revalidatePath("/reservations");
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}

export async function submitPaymentAction(input: {
  reservationId: string;
  method: "Bank Transfer" | "Cheque" | "Cash";
  amountRaw: string;
  proofPath: string | null;
}): Promise<ActionResult<{ id: string; referenceNo: string }>> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  const amount = parsePaymentAmount(input.amountRaw);
  if (!amount) {
    return { ok: false, error: "Please enter a valid payment amount greater than zero." };
  }

  const { data: res } = await auth.supabase
    .from("reservations")
    .select("id, unit_id, units(unit_code)")
    .eq("id", input.reservationId)
    .eq("user_id", auth.user.id)
    .neq("status", "Cancelled")
    .maybeSingle();

  if (!res) {
    return {
      ok: false,
      error: "Please create an active reservation before submitting a payment.",
    };
  }

  const unitRel = res.units as { unit_code?: string } | { unit_code?: string }[] | null;
  const rawCode = Array.isArray(unitRel)
    ? unitRel[0]?.unit_code
    : unitRel?.unit_code;
  const unitCode = (rawCode ?? "UNIT").replace(/[^A-Za-z0-9]/g, "");
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const referenceNo = `MW-PAY-${ymd}-${unitCode}-${rand}`;

  const { data, error } = await auth.supabase
    .from("payments")
    .insert({
      reference_no: referenceNo,
      reservation_id: res.id,
      user_id: auth.user.id,
      method: input.method,
      amount,
      proof_path: input.proofPath,
      status: "Pending Verification",
    })
    .select("id, reference_no")
    .single();

  if (error) return { ok: false, error: error.message };

  revalidatePath("/payment");
  revalidatePath("/payment/receipt");
  revalidatePath("/admin");
  return {
    ok: true,
    data: { id: String(data.id), referenceNo: String(data.reference_no) },
  };
}

export async function sendSupportMessageAction(input: {
  threadId?: string | null;
  propertySlug?: string | null;
  reservationId?: string | null;
  body: string;
  attachmentPath?: string | null;
  attachmentName?: string | null;
  attachmentSize?: string | null;
}): Promise<ActionResult<{ threadId: string }>> {
  const auth = await requireAuthClient();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Authentication required" };
  }

  const text = input.body.trim();
  if (!text && !input.attachmentPath) {
    return { ok: false, error: "Please enter a message or attach a file." };
  }

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("first_name, last_name, role")
    .eq("id", auth.user.id)
    .single();

  const isStaff = profile?.role === "admin" || profile?.role === "agent";
  const senderName =
    `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() ||
    (isStaff ? "Megaworld Specialist" : "Valued Client");

  let threadId = input.threadId ?? null;
  if (!threadId) {
    const { data: existing } = await auth.supabase
      .from("support_threads")
      .select("id")
      .eq("user_id", auth.user.id)
      .maybeSingle();

    if (existing) {
      threadId = String(existing.id);
    } else {
      const { data: created, error: createErr } = await auth.supabase
        .from("support_threads")
        .insert({
          user_id: auth.user.id,
          property_slug: input.propertySlug || null,
          reservation_id: input.reservationId || null,
          subject: "Property Consultation",
        })
        .select("id")
        .single();
      if (createErr) return { ok: false, error: createErr.message };
      threadId = String(created.id);
    }
  }

  const { error: msgErr } = await auth.supabase.from("support_messages").insert({
    thread_id: threadId,
    sender_id: auth.user.id,
    sender_role: isStaff ? "agent" : "buyer",
    sender_name: senderName,
    body: text || `Attached ${input.attachmentName ?? "document"}`,
    attachment_path: input.attachmentPath ?? null,
    attachment_name: input.attachmentName ?? null,
    attachment_size: input.attachmentSize ?? null,
  });

  if (msgErr) return { ok: false, error: msgErr.message };

  await auth.supabase
    .from("support_threads")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", threadId);

  revalidatePath("/support");
  revalidatePath("/admin");
  return { ok: true, data: { threadId } };
}

export async function adminReviewPaymentAction(input: {
  paymentId: string;
  decision: "Verified" | "Rejected";
  notes: string;
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  const { error } = await staff.supabase.rpc("review_payment_atomic", {
    p_payment_id: input.paymentId,
    p_decision: input.decision,
    p_notes: input.notes,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  revalidatePath("/payment");
  revalidatePath("/payment/receipt");
  revalidatePath("/dashboard");
  revalidatePath("/reservations");
  return { ok: true, data: undefined };
}

export async function adminUpdateReservationStatusAction(input: {
  reservationId: string;
  status: "Pending Verification" | "Confirmed" | "Cancelled";
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  if (input.status === "Cancelled") {
    const { error } = await staff.supabase.rpc("cancel_reservation_atomic", {
      p_reservation_id: input.reservationId,
    });
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await staff.supabase
      .from("reservations")
      .update({ status: input.status })
      .eq("id", input.reservationId);
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/reservations");
  return { ok: true, data: undefined };
}

export async function adminUpdateUnitStatusAction(input: {
  unitId: string;
  status: "Available" | "Reserved" | "Sold";
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  const { error } = await staff.supabase
    .from("units")
    .update({ status: input.status })
    .eq("id", input.unitId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath("/reservations");
  return { ok: true, data: undefined };
}

export async function adminAddUnitAction(input: {
  propertySlug: string;
  unitCode: string;
  sectionLabel: string;
  unitType: string;
  areaSqm: number;
  priceNumeric: number;
  orientation: string;
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  if (!input.unitCode.trim() || input.areaSqm <= 0 || input.priceNumeric <= 0) {
    return { ok: false, error: "Unit code, area, and positive Peso price are required." };
  }

  const { error } = await staff.supabase.from("units").insert({
    property_slug: input.propertySlug,
    unit_code: input.unitCode.trim(),
    section_label: input.sectionLabel.trim() || "08",
    unit_type: input.unitType.trim() || "Suite",
    area_sqm: input.areaSqm,
    price_numeric: input.priceNumeric,
    orientation: input.orientation.trim() || "City View",
    status: "Available",
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath("/reservations");
  return { ok: true, data: undefined };
}

export async function adminUpdatePropertyAction(input: {
  slug: string;
  startingPrice: string;
  startingPriceValue: number;
  status: "Pre-selling" | "Ready for Occupancy" | "Newly Launched";
  badge: string;
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  const { error } = await staff.supabase
    .from("properties")
    .update({
      starting_price: input.startingPrice.trim(),
      starting_price_value: input.startingPriceValue,
      status: input.status,
      badge: input.badge.trim(),
    })
    .eq("slug", input.slug);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath("/properties");
  revalidatePath("/");
  return { ok: true, data: undefined };
}

export async function adminUpdateViewingStatusAction(input: {
  viewingId: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
}): Promise<ActionResult> {
  const staff = await requireStaffClient();
  if ("error" in staff) return { ok: false, error: staff.error ?? "Unauthorized" };

  const { error } = await staff.supabase
    .from("viewing_requests")
    .update({ status: input.status })
    .eq("id", input.viewingId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true, data: undefined };
}
