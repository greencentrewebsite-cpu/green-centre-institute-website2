#!/usr/bin/env node

import { createRequire } from "node:module";
import { createClient } from "@supabase/supabase-js";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");

loadEnvConfig(process.cwd());

const expectedProgrammes = [
  {
    id: "basic",
    title: "BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM",
  },
  {
    id: "diploma",
    title: "DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE",
  },
  {
    id: "bsc",
    title: "DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)",
  },
  { id: "postgraduate", title: "POSTGRADUATE PROGRAMS" },
  {
    id: "proficiency",
    title: "OTHER CERTIFICATES PROGRAMS (Proficiency)",
  },
];

const expectedSpecialisations = [
  ["msc-public-health-epidemiology", "M.Sc in Public Health and Epidemiology"],
  ["phd-public-health-epidemiology", "PhD in Public Health and Epidemiology"],
  ["msc-acupuncture", "M.Sc in Acupuncture"],
  ["phd-acupuncture", "PhD in Acupuncture"],
  ["doctorate-acupuncture", "Doctorate in Acupuncture"],
  ["msc-naturopathy", "M.Sc in Naturopathy"],
  ["phd-naturopathy", "PhD in Naturopathy"],
  ["doctorate-naturopathy", "Doctorate in Naturopathy"],
  ["msc-osteopathy", "M.Sc in Osteopathy"],
  ["phd-osteopathy", "PhD in Osteopathy"],
  ["doctorate-osteopathy", "Doctorate in Osteopathy"],
  ["msc-chiropractic", "M.Sc in Chiropractic"],
  ["phd-chiropractic", "PhD in Chiropractic"],
  ["doctorate-chiropractic", "Doctorate in Chiropractic"],
  ["msc-herbal-medicine", "M.Sc in Herbal Medicine"],
  ["phd-herbal-medicine", "PhD in Herbal Medicine"],
  ["doctorate-herbal-medicine", "Doctorate in Herbal Medicine"],
  ["other-related-specialisations", "Other related specialisations"],
] as const;

const expectedTables = [
  "programmes",
  "applicants",
  "academic_backgrounds",
  "completed_programmes",
  "postgraduate_specializations",
  "applications",
  "application_documents",
] as const;

function logStatus(label: string, success: boolean, detail: string) {
  const marker = success ? "PASS" : "CHECK";
  console.log(`[${marker}] ${label}: ${detail}`);
}

async function verifyDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const adminKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

  if (!url || !publicKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
    process.exitCode = 1;
    return;
  }

  const supabaseUrl = url.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  const client = createClient(
    supabaseUrl,
    adminKey ?? publicKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  console.log(
    `Using ${adminKey ? "server admin credentials" : "public read-only credentials"}.`,
  );

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: { apikey: publicKey },
      signal: AbortSignal.timeout(10_000),
    });
    logStatus(
      "Supabase API connection",
      response.ok,
      `Auth health endpoint returned HTTP ${response.status}`,
    );
    if (!response.ok) process.exitCode = 1;
  } catch (error) {
    logStatus(
      "Supabase API connection",
      false,
      error instanceof Error ? error.message : "request failed",
    );
    process.exitCode = 1;
  }

  const tableResults = new Map<string, boolean>();
  for (const table of expectedTables) {
    const { error } = await client.from(table).select("id").limit(0);
    const exists = !error;
    tableResults.set(table, exists);
    logStatus(
      `Table ${table}`,
      exists,
      exists
        ? "available"
        : error.code === "PGRST205"
          ? "not found in the public schema"
          : `not verified (${error.code ?? "query error"})`,
    );
  }

  let allProgrammesMatch = false;
  let allSpecialisationsMatch = false;
  let privateDocumentsBucketReady = false;
  if (tableResults.get("programmes")) {
    const { data, error } = await client
      .from("programmes")
      .select("id, title")
      .order("id");

    if (error) {
      logStatus(
        "Programme reference data",
        false,
        `query failed (${error.code ?? "query error"})`,
      );
    } else {
      const rows = Array.isArray(data) ? data : [];
      allProgrammesMatch =
        rows.length === expectedProgrammes.length &&
        expectedProgrammes.every((programme) =>
          rows.some(
            (row) =>
              row.id === programme.id && row.title === programme.title,
          ),
        );
      logStatus(
        "Programme reference data",
        allProgrammesMatch,
        `${rows.length} row(s); expected five exact official titles`,
      );
    }
  } else {
    logStatus(
      "Programme reference data",
      false,
      "not checked because the programmes table is unavailable",
    );
  }

  if (tableResults.get("postgraduate_specializations")) {
    const { data, error } = await client
      .from("postgraduate_specializations")
      .select("code, title");
    const rows = Array.isArray(data) ? data : [];
    allSpecialisationsMatch =
      !error &&
      rows.length === expectedSpecialisations.length &&
      expectedSpecialisations.every(([code, title]) =>
        rows.some(
          (row) => row.code === code && row.title === title,
        ),
      );
    logStatus(
      "Postgraduate reference data",
      allSpecialisationsMatch,
      error
        ? `query failed (${error.code ?? "query error"})`
        : `${rows.length} row(s); expected ${expectedSpecialisations.length}`,
    );
  } else {
    logStatus(
      "Postgraduate reference data",
      false,
      "not checked because the specialisations table is unavailable",
    );
  }

  const { data: buckets, error: bucketError } =
    await client.storage.listBuckets();
  if (bucketError) {
    logStatus(
      "Private documents bucket",
      false,
      `not verifiable with these credentials (${bucketError.name || "storage error"})`,
    );
  } else {
    const documentsBucket = buckets.find(
      (bucket) => bucket.name === "documents",
    );
    if (!documentsBucket) {
      logStatus(
        "Private documents bucket",
        false,
        adminKey
          ? "not found with server admin credentials"
          : "not listed with public credentials; existence and privacy cannot be verified",
      );
    } else if (documentsBucket.public) {
      logStatus(
        "Private documents bucket",
        false,
        "exists but is PUBLIC; change it to private",
      );
    } else {
      privateDocumentsBucketReady = Boolean(adminKey);
      logStatus(
        "Private documents bucket",
        privateDocumentsBucketReady,
        adminKey
          ? "exists and is private"
          : "listed as private, but confirm with server admin credentials",
      );
    }
  }

  logStatus(
    "Database RLS and storage policies",
    false,
    "not exposed by the public API; inspect the Supabase dashboard or run the read-only SQL checks in ADMISSIONS_SETUP_GUIDE.md",
  );
  console.log(
    "No applicant records, documents, or other database data were written or deleted by this verification.",
  );

  if (
    [...tableResults.values()].some((exists) => !exists) ||
    !allProgrammesMatch ||
    !allSpecialisationsMatch ||
    !privateDocumentsBucketReady
  ) {
    process.exitCode = 1;
  }
}

verifyDatabase().catch((error: unknown) => {
  console.error(
    "Database verification could not complete:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
});
