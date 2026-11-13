#!/bin/bash

# =====================================================================
# GREEN CENTRE ADMISSIONS DATABASE - VERIFICATION SCRIPT
# =====================================================================
#
# This script verifies the Supabase database and storage setup
# for the admissions system.
#
# Run from: npm run verify:db
# Or directly: npx ts-node scripts/verify-database.ts
#
# =====================================================================

# Requires:
# - NEXT_PUBLIC_SUPABASE_URL set
# - NEXT_PUBLIC_SUPABASE_ANON_KEY set
# - Node.js and npm installed
# - Package: @supabase/supabase-js installed

set -e

echo "=================================="
echo "GREEN CENTRE ADMISSIONS VERIFICATION"
echo "=================================="
echo ""

# Check environment variables
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
  echo "❌ NEXT_PUBLIC_SUPABASE_URL not set"
  exit 1
fi

if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
  echo "❌ NEXT_PUBLIC_SUPABASE_ANON_KEY not set"
  exit 1
fi

echo "✅ Environment variables configured"
echo ""

# Run the TypeScript verification script
npx ts-node scripts/verify-database.ts
