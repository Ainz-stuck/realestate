import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?";
const ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

export const STAFF_ROSTER = [
  {
    email: "admin@megaworld-portal.ph",
    role: "admin",
    firstName: "Portal",
    lastName: "Administrator",
    agentTitle: "Head of Operations",
    agentPhone: "+63 (02) 8888-6342",
    agentOffice: "Alliance Global Tower, 36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City",
    agentHours: "Mon - Sat · 8:00 AM - 6:00 PM",
    agentOnline: false,
    propertySlugs: [],
  },
  {
    email: "agent1@megaworld-portal.ph",
    role: "agent",
    firstName: "Maria",
    lastName: "Santos",
    agentTitle: "Senior Property Specialist · Fort Bonifacio",
    agentPhone: "+63 917 811 0101",
    agentOffice: "McKinley West & Uptown Bonifacio Gallery, Taguig City",
    agentHours: "Mon - Sat · 8:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: ["the-albany", "the-florence", "uptown-modern"],
  },
  {
    email: "agent2@megaworld-portal.ph",
    role: "agent",
    firstName: "Rafael",
    lastName: "Mendoza",
    agentTitle: "Property Specialist · C-5 Pasig & Quezon City",
    agentPhone: "+63 917 811 0102",
    agentOffice: "ArcoVia City Showroom, E. Rodriguez Jr. Ave., Pasig City",
    agentHours: "Mon - Sat · 8:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: ["arcovia-palazzo", "18-avenue-de-triomphe", "eastwood-global-plaza"],
  },
  {
    email: "agent3@megaworld-portal.ph",
    role: "agent",
    firstName: "Camille",
    lastName: "Villanueva",
    agentTitle: "Property Specialist · Cavite Eco-Estates",
    agentPhone: "+63 917 811 0103",
    agentOffice: "Maple Grove Lifestyle Hub, General Trias, Cavite",
    agentHours: "Mon - Sat · 9:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: ["maple-grove", "arden-botanical-village"],
  },
  {
    email: "agent4@megaworld-portal.ph",
    role: "agent",
    firstName: "Gabriel",
    lastName: "Navarro",
    agentTitle: "Property Specialist · Central Luzon",
    agentPhone: "+63 917 811 0104",
    agentOffice: "Capital Town Information Center, San Fernando, Pampanga",
    agentHours: "Mon - Sat · 9:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: ["saint-marcel-residences", "one-pasudeco-tower"],
  },
  {
    email: "agent5@megaworld-portal.ph",
    role: "agent",
    firstName: "Elena",
    lastName: "Soriano",
    agentTitle: "Property Specialist · Visayas Hub",
    agentPhone: "+63 917 811 0105",
    agentOffice: "Iloilo Business Park Showroom, Mandurriao, Iloilo City",
    agentHours: "Mon - Sat · 9:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: [
      "firenze-residences",
      "costavida-residential-resort",
      "herald-parksuites",
    ],
  },
  {
    email: "agent6@megaworld-portal.ph",
    role: "agent",
    firstName: "Diego",
    lastName: "Bautista",
    agentTitle: "Premier Commercial Specialist",
    agentPhone: "+63 917 811 0106",
    agentOffice: "10 West Campus & McKinley West Desk, Taguig City",
    agentHours: "Mon - Sat · 8:00 AM - 6:00 PM",
    agentOnline: true,
    propertySlugs: ["10-west-campus"],
  },
];

export function generateStrongPassword(length = 16) {
  const safeLength = Math.max(8, length);
  const chars = [
    UPPER[crypto.randomInt(UPPER.length)],
    LOWER[crypto.randomInt(LOWER.length)],
    DIGITS[crypto.randomInt(DIGITS.length)],
    SYMBOLS[crypto.randomInt(SYMBOLS.length)],
  ];
  for (let i = chars.length; i < safeLength; i += 1) {
    chars.push(ALL_CHARS[crypto.randomInt(ALL_CHARS.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

async function listAllUsersByEmail(supabase) {
  const map = new Map();
  let page = 1;
  const perPage = 200;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Failed listing Supabase Auth users: ${error.message}`);
    const users = data?.users ?? [];
    for (const user of users) {
      if (user.email) map.set(user.email.toLowerCase(), user);
    }
    if (users.length < perPage) break;
    page += 1;
  }
  return map;
}

export async function provisionStaff({
  dryRun = false,
  resetPasswords = false,
} = {}) {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!dryRun && (!url || !serviceKey)) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment or .env.local."
    );
  }

  const results = [];
  const errors = [];
  if (dryRun) {
    for (const member of STAFF_ROSTER) {
      results.push({
        role: member.role,
        email: member.email,
        name: `${member.firstName} ${member.lastName}`,
        password: generateStrongPassword(),
        action: "dry-run",
        assignedProperties: member.propertySlugs.length,
        matchedProperties: member.propertySlugs.length,
      });
    }
    return { results, errors };
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const existingByEmail = await listAllUsersByEmail(supabase);

  for (const member of STAFF_ROSTER) {
    const emailKey = member.email.toLowerCase();
    const existing = existingByEmail.get(emailKey);
    const metadata = {
      first_name: member.firstName,
      last_name: member.lastName,
    };
    let committedPassword = null;

    try {
      let userId;
      let action;
      if (existing) {
        const nextPassword = resetPasswords ? generateStrongPassword() : null;
        const updatePayload = {
          email_confirm: true,
          ban_duration: "none",
          user_metadata: metadata,
          ...(nextPassword ? { password: nextPassword } : {}),
        };
        const { error: updateErr } = await supabase.auth.admin.updateUserById(
          existing.id,
          updatePayload
        );
        if (updateErr) {
          throw new Error(`Failed updating ${member.email}: ${updateErr.message}`);
        }
        committedPassword = nextPassword;
        userId = existing.id;
        action = nextPassword ? "password-reset" : "synced";
      } else {
        const nextPassword = generateStrongPassword();
        const { data: created, error: createErr } = await supabase.auth.admin.createUser({
          email: member.email,
          password: nextPassword,
          email_confirm: true,
          user_metadata: metadata,
        });
        if (createErr || !created?.user) {
          throw new Error(
            `Failed creating ${member.email}: ${createErr?.message ?? "Unknown error"}`
          );
        }
        committedPassword = nextPassword;
        userId = created.user.id;
        action = "created";
      }

      const { error: profileErr } = await supabase.from("profiles").upsert({
        id: userId,
        email: member.email,
        first_name: member.firstName,
        last_name: member.lastName,
        mobile: member.agentPhone,
        role: member.role,
        is_active: true,
        agent_title: member.agentTitle,
        agent_phone: member.agentPhone,
        agent_office: member.agentOffice,
        agent_hours: member.agentHours,
        agent_online: member.agentOnline,
        updated_at: new Date().toISOString(),
      });
      if (profileErr) {
        throw new Error(`Failed syncing profile for ${member.email}: ${profileErr.message}`);
      }

      let matchedProperties = 0;
      if (member.propertySlugs.length > 0) {
        const { data: updatedProps, error: propErr } = await supabase
          .from("properties")
          .update({
            default_agent_id: userId,
            updated_at: new Date().toISOString(),
          })
          .in("slug", member.propertySlugs)
          .select("slug");
        if (propErr) {
          throw new Error(
            `Failed assigning properties to ${member.email}: ${propErr.message}`
          );
        }
        matchedProperties = Array.isArray(updatedProps) ? updatedProps.length : 0;
      }

      results.push({
        role: member.role,
        email: member.email,
        name: `${member.firstName} ${member.lastName}`,
        password: committedPassword ?? "(unchanged)",
        action,
        assignedProperties: member.propertySlugs.length,
        matchedProperties,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(msg);
      results.push({
        role: member.role,
        email: member.email,
        name: `${member.firstName} ${member.lastName}`,
        password: committedPassword ?? "(unchanged)",
        action: "failed",
        error: msg,
        assignedProperties: member.propertySlugs.length,
        matchedProperties: 0,
      });
    }
  }

  return { results, errors };
}

const isCli =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCli) {
  const dryRun = process.argv.includes("--dry-run");
  const resetPasswords = process.argv.includes("--reset-passwords");
  provisionStaff({ dryRun, resetPasswords })
    .then(({ results, errors }) => {
      console.log(
        JSON.stringify({ dryRun, resetPasswords, provisioned: results, errors }, null, 2)
      );
      if (errors.length > 0) process.exit(1);
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
