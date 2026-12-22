const importModule = module.require.bind(module);
const assert = importModule("node:assert/strict");
const fs = importModule("node:fs");
const path = importModule("node:path");
const test = importModule("node:test");
const typescript = importModule("typescript");

function loadModule(relativePath, dependencies = {}, environment = {}, fetchImplementation = global.fetch) {
  const filename = path.join(__dirname, "..", relativePath);
  const output = typescript.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: typescript.ModuleKind.CommonJS, target: typescript.ScriptTarget.ES2022 },
    fileName: filename,
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", "process", "fetch", output)(
    (name) => Object.hasOwn(dependencies, name) ? dependencies[name] : importModule(name),
    loaded, loaded.exports, { env: environment }, fetchImplementation,
  );
  return loaded.exports;
}

const programmes = loadModule("src/lib/programmes.ts");
const validation = loadModule("src/lib/registration-form-validation.ts", { "@/lib/programmes": programmes });
const adminTypes = loadModule("src/lib/registration-admin-types.ts");
const key = "a0000000-0000-4000-8000-000000000001";
const document = new File(["%PDF-test"], "synthetic.pdf", { type: "application/pdf" });

function setup({ saveError = false, emailSent = true, configured = true } = {}) {
  const applications = new Map();
  const uploads = [];
  let notifications = 0;
  const client = {
    storage: { from: () => ({
      upload: async (name) => { uploads.push(name); return { error: null }; },
      remove: async (names) => { for (const name of names) uploads.splice(uploads.indexOf(name), 1); return { error: null }; },
    }) },
    async rpc(name, input) {
      assert.equal(name, "submit_registration");
      if (saveError) return { data: null, error: { code: "test_failure" } };
      const existing = applications.get(input.p_key);
      if (existing) return { data: existing.hash === input.p_hash
        ? { created: false, id: existing.id, referenceNumber: existing.reference, notificationStatus: existing.notification }
        : { conflict: true }, error: null };
      const record = {
        id: input.p_application_id, hash: input.p_hash, values: input.p_values,
        documents: input.p_documents, reference: "GCI-2026-0123456789ABCDEF", notification: "pending",
      };
      applications.set(input.p_key, record);
      return { data: { created: true, id: record.id, referenceNumber: record.reference, notificationStatus: "pending" }, error: null };
    },
  };
  const route = loadModule("src/app/api/admissions/applications/route.ts", {
    "@/lib/programmes": programmes,
    "@/lib/registration-form-validation": validation,
    "@/lib/supabase-admin": { createSupabaseAdminClient: () => configured ? client : null },
    "@/lib/registration-email": { sendRegistrationNotification: async () => {
      notifications += 1;
      applications.get(key).notification = emailSent ? "sent" : "failed";
      return emailSent;
    } },
  });
  return { route, applications, uploads, get notifications() { return notifications; } };
}

function request(overrides = {}, documents = {}) {
  const values = {
    submissionKey: key, programmeId: "basic", applicationRoute: "standard",
    fullName: "Synthetic Test Applicant", phone: "+2348000000000", whatsapp: "+2348000000000",
    email: "synthetic-test@example.invalid", country: "Nigeria", residentialAddress: "Synthetic test address",
    previousInstitution: "Synthetic test institution", qualifications: "Test qualification",
    oLevelSubjects: "[]", ...overrides,
  };
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  for (const [name, value] of Object.entries(documents)) form.append(`documents.${name}`, value);
  return new Request("http://localhost/api/admissions/applications", { method: "POST", body: form });
}

test("rejects phone numbers longer than Firestore permits", () => {
  const errors = validation.validateRegistrationForm({
    programmeId: "basic", applicationRoute: "standard",
    fullName: "TEST DATA", phone: `1234567${" ".repeat(58)}8`,
    whatsapp: "12345678", email: "test@example.invalid", country: "TEST",
    residentialAddress: "TEST", previousInstitution: "TEST",
    qualifications: "TEST", oLevelSubjects: [],
  });
  assert.equal(errors.phone, "Enter a valid phone number.");
});

test("saves all five programme categories and validates both alternative entry routes", async () => {
  const subjects = JSON.stringify(["Physics", "Chemistry", "Biology", "Mathematics", "English Language"].map((subject) => ({ subject, grade: "C6" })));
  const cases = [
    [{ programmeId: "basic" }, {}],
    [{ programmeId: "proficiency", qualifications: "" }, {}],
    [{ programmeId: "postgraduate" }, {}],
    [{ programmeId: "diploma", oLevelSubjects: subjects }, { o_level_results: document }],
    [{ programmeId: "bsc", oLevelSubjects: subjects }, { o_level_results: document }],
    [{ programmeId: "diploma", applicationRoute: "alternative" }, { basic_certificate: document }],
    [{ programmeId: "bsc", applicationRoute: "direct-entry" }, { diploma_certificate: document }],
  ];
  for (const [values, files] of cases) {
    const context = setup();
    const response = await context.route.POST(request(values, files));
    const result = await response.json();
    assert.equal(response.status, 201, JSON.stringify(result));
    assert.equal(result.saved, true);
    assert.match(result.referenceNumber, /^GCI-\d{4}-[A-F0-9]{16}$/);
    assert.equal(context.applications.get(key).values.programmeId, values.programmeId);
    assert.equal(context.notifications, 1);
    assert.equal(context.uploads.length, Object.keys(files).length);
  }
});

test("rejects invalid personal data, grades, routes and document uploads before saving", async () => {
  const cases = [
    [{ fullName: "" }, {}], [{ previousInstitution: "" }, {}], [{ email: "not-an-email" }, {}],
    [{ phone: "invalid" }, {}], [{ programmeId: "international" }, {}],
    [{ programmeId: "postgraduate", qualifications: "" }, {}],
    [{ programmeId: "diploma", applicationRoute: "alternative" }, {}],
    [{ programmeId: "bsc", applicationRoute: "direct-entry" }, {}],
    [{ programmeId: "bsc", oLevelSubjects: JSON.stringify(["Physics", "Chemistry", "Biology", "Mathematics", "English Language"].map((subject) => ({ subject, grade: "F9" }))) }, { o_level_results: document }],
    [{ programmeId: "diploma", applicationRoute: "alternative" }, { basic_certificate: new File(["not pdf"], "fake.pdf", { type: "application/pdf" }) }],
    [{ programmeId: "diploma", applicationRoute: "alternative" }, { basic_certificate: new File([Buffer.alloc(10 * 1024 * 1024 + 1)], "too-large.pdf", { type: "application/pdf" }) }],
    [{ programmeId: "diploma", applicationRoute: "alternative" }, { diploma_certificate: document }],
  ];
  for (const [values, files] of cases) {
    const context = setup();
    const response = await context.route.POST(request(values, files));
    assert.equal(response.status, 422);
    assert.equal(context.applications.size, 0);
    assert.equal(context.uploads.length, 0);
  }
});

test("prevents duplicate submissions and rejects a different payload with the same key", async () => {
  const context = setup();
  const values = { programmeId: "diploma", applicationRoute: "alternative" };
  const first = await context.route.POST(request(values, { basic_certificate: document }));
  const second = await context.route.POST(request(values, { basic_certificate: document }));
  assert.equal((await first.json()).referenceNumber, (await second.json()).referenceNumber);
  assert.equal(context.applications.size, 1);
  assert.equal(context.notifications, 1);
  assert.equal(context.uploads.length, 1);
  const changed = await context.route.POST(request({ ...values, fullName: "Different test" }, { basic_certificate: document }));
  assert.equal(changed.status, 409);
  assert.equal(context.uploads.length, 1);
});

test("does not claim success for missing configuration or unconfirmed database saves", async () => {
  for (const options of [{ configured: false }, { saveError: true }]) {
    const context = setup(options);
    const response = await context.route.POST(request());
    assert.equal(response.status, 503);
    assert.notEqual((await response.json()).saved, true);
    assert.equal(context.notifications, 0);
  }
});

test("retains a saved registration when email fails", async () => {
  const context = setup({ emailSent: false });
  const result = await (await context.route.POST(request())).json();
  assert.equal(result.saved, true);
  assert.equal(result.emailSent, false);
  assert.equal(context.applications.get(key).notification, "failed");
});

test("EmailJS success and failure update the durable notification status", async () => {
  for (const httpStatus of [200, 500]) {
    let updated;
    let emailBody;
    const client = {
      rpc: async () => ({ data: true, error: null }),
      from: () => ({
        select: () => ({ eq: () => ({ single: async () => ({ data: {
          id: "test", reference_number: "GCI-TEST", programme_id: "basic", submitted_at: "2026-11-26T00:00:00Z",
          applicants: { full_legal_name: "Synthetic Test", phone: "+2348000000000", email: "test@example.invalid" },
        }, error: null }) }) }),
        update: (values) => { updated = values; return { eq: () => ({ eq: () => ({ select: () => ({ maybeSingle: async () => ({ data: { id: "test" }, error: null }) }) }) }) }; },
      }),
    };
    const email = loadModule("src/lib/registration-email.ts", {
      "server-only": {}, "@/lib/registration-form-validation": validation,
    }, { EMAILJS_SERVICE_ID: "test", EMAILJS_TEMPLATE_ID: "test", EMAILJS_PUBLIC_KEY: "test", EMAILJS_PRIVATE_KEY: "test" },
    async (_url, options) => { emailBody = JSON.parse(options.body); return new Response(null, { status: httpStatus }); });
    assert.equal(await email.sendRegistrationNotification(client, "test"), httpStatus === 200);
    assert.equal(updated.notification_status, httpStatus === 200 ? "sent" : "failed");
    assert.equal(emailBody.template_params.to_email, "greencentrewebsite@gmail.com");
    assert.match(emailBody.template_params.message, /2026-11-26/);
  }
});

test("missing EmailJS credentials record a failed notification without contacting the provider", async () => {
  let updated;
  const client = {
    rpc: async () => ({ data: true, error: null }),
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: {
        id: "test", reference_number: "GCI-TEST", programme_id: "basic", submitted_at: "2026-11-26T00:00:00Z",
        applicants: { full_legal_name: "Synthetic Test", phone: "+2348000000000", email: "test@example.invalid" },
      }, error: null }) }) }),
      update: (values) => { updated = values; return { eq: () => ({ eq: () => ({ select: () => ({ maybeSingle: async () => ({ data: { id: "test" }, error: null }) }) }) }) }; },
    }),
  };
  const email = loadModule("src/lib/registration-email.ts", {
    "server-only": {}, "@/lib/registration-form-validation": validation,
  }, {}, async () => { throw new Error("Provider must not be called"); });
  assert.equal(await email.sendRegistrationNotification(client, "test"), false);
  assert.equal(updated.notification_status, "failed");
});

test("registration admin authorization rejects missing and unauthorized users", async () => {
  for (const authorized of [false, true]) {
    const helper = loadModule("src/lib/registration-admin.ts", {
      "server-only": {},
      "@/lib/supabase-admin": { createSupabaseAdminClient: () => ({}) },
      "@supabase/supabase-js": { createClient: () => ({
        auth: { getUser: async () => ({ data: { user: { id: "user-1" } }, error: null }) },
        from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: authorized ? { user_id: "user-1" } : null, error: null }) }) }) }),
      }) },
    }, { NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test" });
    assert.equal((await helper.requireRegistrationAdmin(new Request("http://localhost"))).error.status, 401);
    const result = await helper.requireRegistrationAdmin(new Request("http://localhost", { headers: { authorization: "Bearer token" } }));
    if (authorized) assert.equal(result.userId, "user-1");
    else assert.equal(result.error.status, 403);
  }
});

test("admin updates require authorization and pass status, payment and actor to the audited transaction", async () => {
  let parameters;
  const client = { rpc: async (_name, input) => { parameters = input; return { data: true, error: null }; } };
  for (const allowed of [false, true]) {
    const route = loadModule("src/app/api/admin/registrations/route.ts", {
      "@/lib/registration-admin": { requireRegistrationAdmin: async () => allowed ? { client, userId: "admin-id" } : { error: new Response(null, { status: 401 }) } },
      "@/lib/registration-email": {}, "@/lib/registration-admin-types": adminTypes,
    });
    const response = await route.PATCH(new Request("http://localhost", { method: "PATCH", body: JSON.stringify({
      id: key, status: "under_review", paymentStatus: "verified", notes: "Verified manually",
    }) }));
    assert.equal(response.status, allowed ? 200 : 401);
    if (allowed) {
      assert.equal(parameters.p_actor, "admin-id");
      assert.equal(parameters.p_status, "under_review");
      assert.equal(parameters.p_payment_status, "verified");
    }
  }
});

test("only authorized admin notification retries invoke the provider", async () => {
  let calls = 0;
  for (const [allowed, sent, status] of [[false, true, 401], [true, false, 409], [true, true, 200]]) {
    const route = loadModule("src/app/api/admin/registrations/route.ts", {
      "@/lib/registration-admin": { requireRegistrationAdmin: async () => allowed ? { client: {}, userId: "admin-id" } : { error: new Response(null, { status: 401 }) } },
      "@/lib/registration-email": { sendRegistrationNotification: async (_client, id, actor) => {
        calls += 1; assert.equal(id, key); assert.equal(actor, "admin-id"); return sent;
      } },
      "@/lib/registration-admin-types": adminTypes,
    });
    const response = await route.POST(new Request("http://localhost", { method: "POST", body: JSON.stringify({ action: "retry_notification", id: key }) }));
    assert.equal(response.status, status);
  }
  assert.equal(calls, 2);
});

test("filters by name, reference, email, programme, date and statuses", () => {
  const record = { reference_number: "GCI-TEST", programme_id: "basic", submitted_at: "2026-11-26T00:00:00Z", status: "submitted", payment_status: "pending", applicants: { full_legal_name: "Synthetic Test", email: "test@example.invalid" } };
  const blank = { search: "", programme: "", date: "", status: "", payment: "" };
  for (const search of ["synthetic", "gci-test", "example.invalid"]) {
    assert.equal(adminTypes.filterRegistrations([record], { ...blank, search }).length, 1);
  }
  assert.equal(adminTypes.filterRegistrations([record], { ...blank, programme: "basic", date: "2026-11-26", status: "submitted", payment: "pending" }).length, 1);
  for (const filter of [{ programme: "bsc" }, { date: "2026-11-25" }, { status: "approved" }, { payment: "verified" }]) {
    assert.equal(adminTypes.filterRegistrations([record], { ...blank, ...filter }).length, 0);
  }
});
