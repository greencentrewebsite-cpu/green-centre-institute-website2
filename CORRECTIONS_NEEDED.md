# Database Schema Corrections Required

**Date**: 2026-11-13  
**Status**: CRITICAL CORRECTIONS IDENTIFIED - DO NOT DEPLOY YET

## Issues Identified

### 1. ❌ WRONG Programme Categories (Currently)
Current schema has:
- basic
- diploma
- bsc
- masters
- doctorate

### 2. ✅ CORRECT Programme Categories (Required)
The ACTUAL five official programme categories are:

1. **BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM**
   - ID: basic
   - Duration: 4 months

2. **DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE**
   - ID: diploma
   - Duration: 8 months
   - Has alternative route

3. **DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)**
   - ID: bsc
   - Duration: 1 year
   - Has direct-entry option

4. **POST GRADUATE PROGRAMS**
   - ID: postgraduate
   - Duration: To be decided by the Institute
   - Contains: Masters, PhD, and other postgraduate qualifications
   - NOT separate masters/doctorate categories

5. **OTHER CERTIFICATES PROGRAMS (Proficiency)**
   - ID: proficiency
   - Duration: Varies
   - Proficiency-level certificates and specializations

### 3. ❌ WRONG Document Requirements (Currently)
Current schema:
- Fixed to: certificate + photograph
- Encoded in constraints: `one_certificate UNIQUE`, `one_photograph UNIQUE`
- Cannot handle programme-specific document requirements

### 4. ✅ CORRECT Document Requirements
Must support programme-specific requirements:

**Basic Programme**: 
- Passport photograph (required)

**Diploma Programme**:
- Passport photograph (required)
- O-Level results (required)
- **OR** Basic certificate (if using alternative route)

**BSc Degree Programme**:
- Passport photograph (required)
- O-Level results (required)
- **OR** Diploma certificate (if direct-entry)

**Postgraduate Programmes**:
- Passport photograph (required)
- Relevant academic credentials (programme-specific - cannot be invented)
- No generic requirements - each postgraduate programme defines its own

**Proficiency Programmes**:
- Passport photograph (required only)

---

## Files That Need Correction

### 1. ADMISSIONS_SCHEMA.sql
**Changes needed**:
- [ ] Update programmes table CHECK constraint: `id IN ('basic', 'diploma', 'bsc', 'postgraduate', 'proficiency')`
- [ ] Update programme titles to ACTUAL full names
- [ ] Remove hardcoded document constraints (`one_certificate`, `one_photograph`)
- [ ] Update application_documents.document_type CHECK to: `('passport_photograph', 'o_level_results', 'basic_certificate', 'diploma_certificate', 'postgraduate_credential')`
- [ ] Change document constraints to ALLOW MULTIPLE documents per type (remove UNIQUE constraints)
- [ ] Allow programme-specific document requirements
- [ ] Update INSERT data for programmes (5 programmes, correct names)
- [ ] Add data constraints/comments about document requirements per programme

### 2. src/lib/programmes.ts
**Changes needed**:
- [ ] Update programmeIds: `['basic', 'diploma', 'bsc', 'postgraduate', 'proficiency']`
- [ ] Update programme titles to ACTUAL full names
- [ ] Update programme routes (keep /programmes/basic, etc. or change?)
- [ ] Add programme metadata: document requirements, alternative routes, direct-entry options

### 3. src/lib/registration-validation.ts
**Changes needed**:
- [ ] Update documentUploadRules to support all document types:
  - `passport_photograph`
  - `o_level_results`
  - `basic_certificate`
  - `diploma_certificate`
  - `postgraduate_credential`
- [ ] Make document requirements programme-specific
- [ ] Remove hardcoded requirement for exactly 2 documents
- [ ] Update validation to enforce programme-specific document requirements

### 4. scripts/verify-database.ts
**Changes needed**:
- [ ] Update programmes verification to check for 5 programmes:
  - basic
  - diploma
  - bsc
  - postgraduate
  - proficiency
- [ ] Update programmes list display

### 5. All Documentation Files
**Changes needed**:
- [ ] Update QUICK_START.md: Programme list references
- [ ] Update ADMISSIONS_SETUP_GUIDE.md: Programme list and document requirements
- [ ] Update SETUP_COMPLETION_SUMMARY.md: Database schema explanation
- [ ] Update README_ADMISSIONS_DATABASE.md: Schema diagrams and table descriptions
- [ ] Update SESSION_SUMMARY.md: What was changed
- [ ] Update DEPLOYMENT_CHECKLIST.txt: Programmes to verify
- [ ] Update START_HERE.md: Programme list

---

## Critical Schema Design Issues to Fix

### Issue 1: Document Constraints Are Too Rigid
**Current**:
```sql
CONSTRAINT one_certificate UNIQUE (application_id, document_type) 
  WHERE document_type = 'certificate',
CONSTRAINT one_photograph UNIQUE (application_id, document_type) 
  WHERE document_type = 'photograph'
```

**Problem**: 
- Assumes every application has exactly 1 certificate and 1 photograph
- Doesn't support Diploma having "Basic certificate OR O-Level results"
- Doesn't support BSc having "Diploma certificate OR O-Level results"
- Postgraduate programmes need different documents entirely

**Solution**: 
- Remove these UNIQUE constraints
- Allow multiple documents per application
- Store document requirements in programme metadata or separate table
- Validate at application submission level (in API), not at database constraint level

### Issue 2: Document Types Are Fixed
**Current**:
```sql
document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('certificate', 'photograph'))
```

**Problem**:
- Only supports generic "certificate" and "photograph"
- Can't distinguish O-Level results from Diploma certificate
- Can't distinguish Basic certificate from Diploma certificate

**Solution**:
- Expand document_type enum to include specific types
- Map document types to file requirements (format, size, mime-type)

### Issue 3: Programme Structure
**Current**: 5 separate programmes (basic, diploma, bsc, masters, doctorate)

**Problem**:
- Masters and Doctorate should be under a single "Postgraduate" programme
- Different postgraduate pathways are specializations, not separate programmes
- Creates misleading "one application per programme" constraint

**Solution**:
- Reduce to 5 main categories
- Use programme metadata to define variants/pathways
- Consider adding optional `specialization` or `track` field if needed

---

## Remaining Assumptions to Clarify

1. **Document Storage Structure**
   - Should documents be stored per-application or per-applicant-per-programme?
   - Current: `documents/applications/{app_id}/{doc_type}/{file_id}`
   - Suggested: Keep this, but expand {doc_type} values

2. **Postgraduate Programmes**
   - How are specific postgraduate pathways (Masters, PhD, etc.) differentiated?
   - Stored in `notes` field? Separate `specialization` field? Programme metadata?
   - **ACTION**: Confirm structure before deployment

3. **Alternative Routes & Direct Entry**
   - Diploma has "alternative route" (using Basic certificate instead of O-Level)
   - BSc has "direct-entry" (using Diploma certificate)
   - Should these be tracked separately?
   - **ACTION**: Confirm if application should store which route was used

4. **Document Requirement Enforcement**
   - Currently: Database constraints (UNIQUE)
   - Needed: Programme-specific requirements
   - Options:
     a) Enforce in API validation only (flexible, risky)
     b) Create separate DocumentRequirements table (complex)
     c) Store in programme metadata JSON (flexible, queryable)
   - **RECOMMENDATION**: API validation + programme metadata

5. **Postgraduate Document Requirements**
   - User says "must not be invented"
   - What ARE the actual requirements for each postgraduate programme?
   - Different for Masters vs. PhD vs. Certificate programs under Postgraduate?
   - **ACTION**: Need explicit list before deployment

---

## Action Required

### Before Proceeding:
1. ✅ Confirm the 5 actual programme categories (CONFIRMED - see above)
2. ⏳ Confirm document requirements for Postgraduate programmes
3. ⏳ Confirm if alternative routes should be tracked in database
4. ⏳ Confirm if postgraduate specializations need separate tracking

### Files to Fix:
1. ADMISSIONS_SCHEMA.sql (PRIORITY)
2. src/lib/programmes.ts
3. src/lib/registration-validation.ts
4. scripts/verify-database.ts
5. All documentation files

### Timeline:
- Correction: ~2-3 hours
- Testing: ~1-2 hours
- Documentation update: ~1-2 hours
- **Total before deployment**: ~4-6 hours

---

## DO NOT DEPLOY
**The current database schema is INCORRECT and will not support the actual admissions workflow.**

Wait for corrections before running ADMISSIONS_SCHEMA.sql in Supabase.
