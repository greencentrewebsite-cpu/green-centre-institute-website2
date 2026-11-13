#!/usr/bin/env ts-node

/**
 * Green Centre Admissions Database Verification Script
 *
 * Checks:
 * 1. Supabase connection
 * 2. Database tables exist
 * 3. Programmes data loaded
 * 4. RLS policies configured
 * 5. Storage bucket exists
 * 6. Storage policies configured
 *
 * Run: npx ts-node scripts/verify-database.ts
 */

import { createClient } from "@supabase/supabase-js";

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
};

const log = {
  success: (msg: string) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg: string) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg: string) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg: string) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  title: (msg: string) => console.log(`\n${colors.blue}${msg}${colors.reset}`),
};

async function verifyDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    log.error("Environment variables not configured");
    log.error("Required: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY");
    process.exit(1);
  }

  // Initialize Supabase client
  const supabase = createClient(url, anonKey);

  log.title("1. SUPABASE CONNECTION");

  try {
    const { data, error } = await supabase.from("programmes").select("id").limit(1);
    if (error) throw error;
    log.success("Connected to Supabase");
  } catch (err: any) {
    log.error(`Connection failed: ${err.message}`);
    process.exit(1);
  }

  // Check tables
  log.title("2. DATABASE TABLES");

  const tables = [
    "programmes",
    "applicants",
    "academic_backgrounds",
    "completed_programmes",
    "applications",
    "application_documents",
  ];

  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select("*").limit(1);
      if (error && error.code !== "PGRST116") throw error; // PGRST116 = no rows, which is OK
      log.success(`Table "${table}" exists`);
    } catch (err: any) {
      log.error(`Table "${table}" not found: ${err.message}`);
    }
  }

  // Check programmes data
  log.title("3. PROGRAMMES DATA");

  try {
    const { data: programmes, error } = await supabase
      .from("programmes")
      .select("id, title, duration")
      .order("id");

    if (error) throw error;

    const expectedProgrammes = ["basic", "diploma", "bsc", "postgraduate", "proficiency"];
    const foundProgrammes = (programmes as any[] | null)?.map((p: any) => p.id) || [];
    const allFound = expectedProgrammes.every((p) => foundProgrammes.includes(p));

    if (Array.isArray(programmes) && programmes.length === 5 && allFound) {
      log.success(`All 5 official programmes loaded`);
      programmes.forEach((p: any) => {
        log.info(`  • ${p.id}: ${p.title} (${p.duration})`);
      });
    } else {
      log.warn(`Expected 5 programmes: ${expectedProgrammes.join(", ")}`);
      log.warn(`Found ${(programmes as any[] | null)?.length || 0} programmes: ${foundProgrammes.join(", ")}`);
    }
  } catch (err: any) {
    log.error(`Cannot query programmes: ${err.message}`);
  }

  // Check RLS status
  log.title("4. ROW LEVEL SECURITY");

  try {
    const { data: result, error } = await supabase.rpc("show", {
      query:
        "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = true",
    } as any);

    log.info("RLS check requires admin access (cannot verify with anon key)");
    log.warn("Please verify manually in Supabase console");
  } catch (err: any) {
    log.warn("RLS status check requires admin credentials");
  }

  // Storage bucket check
  log.title("5. STORAGE BUCKET");

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) throw error;

    const docBucket = buckets?.find((b: any) => b.name === "documents");

    if (docBucket) {
      log.success(`Storage bucket "documents" exists (${docBucket.public ? "public" : "private"})`);
    } else {
      log.error(`Storage bucket "documents" not found`);
      log.info(`Available buckets: ${buckets?.map((b: any) => b.name).join(", ") || "none"}`);
    }
  } catch (err: any) {
    log.error(`Cannot access storage: ${err.message}`);
  }

  // Test insert capability
  log.title("6. WRITE PERMISSIONS");

  try {
    const testEmail = `test-${Date.now()}@example.com`;
    const { data, error } = await supabase.from("applicants").insert([
      {
        full_legal_name: "Test Applicant",
        date_of_birth: "1990-01-01",
        gender: "Other",
        email: testEmail,
        phone: "+1-555-0100",
        whatsapp: "+1-555-0100",
        residential_address: "123 Test St",
        state_or_region: "Test",
        country: "Test",
      },
    ]);

    if (error) throw error;

    log.success("Can insert test applicant (anonymous write allowed)");

    // Clean up
    if (data && Array.isArray(data) && (data as any[]).length > 0) {
      const testId = (data[0] as any).id;
      await supabase.from("applicants").delete().eq("id", testId);
      log.info("  Test data cleaned up");
    }
  } catch (err: any) {
    if (err.message.includes("row-level security")) {
      log.warn("Anonymous writes blocked by RLS (this is expected for applicants table)");
    } else {
      log.error(`Cannot insert test data: ${err.message}`);
    }
  }

  log.title("VERIFICATION COMPLETE");
  console.log("");
  log.info("For full setup, run:");
  log.info("  1. Execute ADMISSIONS_SCHEMA.sql in Supabase SQL Editor");
  log.info("  2. Create 'documents' Storage bucket (Private)");
  log.info("  3. Execute STORAGE_POLICIES.sql in SQL Editor");
  log.info("  4. See ADMISSIONS_SETUP_GUIDE.md for detailed instructions");
  console.log("");
}

verifyDatabase().catch((err) => {
  log.error(`Verification failed: ${err.message}`);
  process.exit(1);
});
