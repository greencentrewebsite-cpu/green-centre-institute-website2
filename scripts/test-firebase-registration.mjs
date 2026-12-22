import nextEnv from "@next/env";
import { FirebaseError } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getBytes,
  ref,
  uploadBytes,
} from "firebase/storage";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
  signInWithEmailAndPassword,
} from "firebase/auth";

nextEnv.loadEnvConfig(process.cwd());

const { firebaseApp, firestore, storage } = await import("../src/lib/firebase.ts");
const auth = getAuth(firebaseApp);
connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
connectStorageEmulator(storage, "127.0.0.1", 9199);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

const testSubjects = [
  { subject: "Physics", grade: "C4" },
  { subject: "Chemistry", grade: "C5" },
  { subject: "Biology", grade: "B3" },
  { subject: "Mathematics", grade: "C6" },
  { subject: "English Language", grade: "A1" },
];

async function createRegistration(programmeId, applicationRoute, subjects, attachmentType) {
  const registration = doc(collection(firestore, "registrations"));
  const reference = attachmentType
    ? `registrations/${registration.id}/${attachmentType}`
    : undefined;
  const documents = reference
    ? [{
        documentType: attachmentType,
        fileName: "TEST DATA - sample.png",
        contentType: "image/png",
        fileSize: 8,
        storagePath: reference,
      }]
    : [];

  if (reference) {
    await uploadBytes(
      ref(storage, reference),
      Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]),
      { contentType: "image/png" },
    );
  }

  await setDoc(registration, {
    programmeId,
    applicationRoute,
    fullName: "TEST DATA - Firebase rules check",
    phone: "0000000000",
    whatsapp: "0000000000",
    email: "firebase-test@example.invalid",
    country: "TEST",
    residentialAddress: "TEST DATA ONLY",
    previousInstitution: "TEST DATA ONLY",
    qualifications: "TEST DATA ONLY",
    oLevelSubjects: subjects,
    documents,
    submittedAt: serverTimestamp(),
  });

  return { registration, reference };
}

async function expectDenied(operation, expectedCode, label) {
  try {
    await operation;
  } catch (error) {
    if (error instanceof FirebaseError && error.code === expectedCode) {
      if (error.message.includes("maximum of 1000 expressions")) {
        throw new Error(`${label} denial exceeded the Firestore rules expression limit.`);
      }
      return;
    }
    throw error;
  }
  throw new Error(`${label} unexpectedly succeeded.`);
}

const validCases = [
  ["basic", "standard", [], undefined],
  ["diploma", "standard", [
    { subject: "English", grade: "C4" },
    { subject: "Biology", grade: "C5" },
    { subject: "Chemistry", grade: "B3" },
    { subject: "Physics", grade: "C6" },
    { subject: "Mathematics", grade: "A1" },
  ], "o_level_results"],
  ["diploma", "alternative", [], "basic_certificate"],
  ["bsc", "standard", testSubjects, "o_level_results"],
  ["bsc", "direct-entry", [], "diploma_certificate"],
  ["postgraduate", "standard", [], undefined],
  ["proficiency", "standard", [], undefined],
];

let created = 0;
let firstRegistration;
let registrationWithAttachment;
for (const [programmeId, route, subjects, attachmentType] of validCases) {
  const result = await createRegistration(
    programmeId,
    route,
    subjects,
    attachmentType,
  );
  firstRegistration ??= result;
  if (result.reference) registrationWithAttachment ??= result;
  created += 1;
}

await expectDenied(
  getDoc(firstRegistration.registration),
  "permission-denied",
  "Public registration read",
);
await expectDenied(
  getDocs(collection(firestore, "registrations")),
  "permission-denied",
  "Public registration list",
);
await expectDenied(
  updateDoc(firstRegistration.registration, { status: "approved" }),
  "permission-denied",
  "Public status update",
);
await expectDenied(
  deleteDoc(firstRegistration.registration),
  "permission-denied",
  "Public registration deletion",
);

const publicBasicData = {
  programmeId: "basic",
  applicationRoute: "standard",
  fullName: "TEST DATA - invalid registration",
  phone: "0000000000",
  whatsapp: "0000000000",
  email: "firebase-test@example.invalid",
  country: "TEST",
  residentialAddress: "TEST DATA ONLY",
  previousInstitution: "TEST DATA ONLY",
  qualifications: "TEST DATA ONLY",
  oLevelSubjects: [],
  documents: [],
};
const statusRegistration = doc(collection(firestore, "registrations"));
await expectDenied(
  setDoc(statusRegistration, {
    ...publicBasicData,
    submittedAt: serverTimestamp(),
    status: "approved",
  }),
  "permission-denied",
  "Registration create with status field",
);
await expectDenied(
  setDoc(doc(firestore, "registrations", "invalid-id"), {
    ...publicBasicData,
    submittedAt: serverTimestamp(),
  }),
  "permission-denied",
  "Registration create with invalid document ID",
);

const invalidBsc = doc(collection(firestore, "registrations"));
await expectDenied(
  setDoc(invalidBsc, {
    programmeId: "bsc",
    applicationRoute: "standard",
    fullName: "TEST DATA - invalid BSc eligibility",
    phone: "0000000000",
    whatsapp: "0000000000",
    email: "firebase-test@example.invalid",
    country: "TEST",
    residentialAddress: "TEST DATA ONLY",
    previousInstitution: "TEST DATA ONLY",
    qualifications: "TEST DATA ONLY",
    oLevelSubjects: [],
    documents: [],
    submittedAt: serverTimestamp(),
  }),
  "permission-denied",
  "BSc registration missing required O-Level subjects",
);

await expectDenied(
  setDoc(doc(firestore, "other-collection", "test"), { test: true }),
  "permission-denied",
  "Public write to another collection",
);

if (registrationWithAttachment?.reference) {
  await expectDenied(
    getBytes(ref(storage, registrationWithAttachment.reference)),
    "storage/unauthorized",
    "Public supporting-document read",
  );
}

// Administrator allow-list checks. The admin document is seeded with the
// emulator's owner bypass token, which mirrors provisioning from the Console.
async function seedAdmin(uid) {
  const response = await fetch(
    `http://127.0.0.1:8080/v1/projects/green-centre-website/databases/(default)/documents/admins?documentId=${uid}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
      body: JSON.stringify({ fields: { role: { stringValue: "TEST DATA admin" } } }),
    },
  );
  if (!response.ok) {
    throw new Error(`Seeding admin document failed with HTTP ${response.status}.`);
  }
}

const adminEmail = "greencentrewebsite@gmail.com";
const outsiderEmail = "test-admin-gate-outsider@example.invalid";
const password = "TestDataOnly-123456";
const adminCredential = await createUserWithEmailAndPassword(auth, adminEmail, password);
const adminUid = adminCredential.user.uid;
const outsiderCredential = await createUserWithEmailAndPassword(auth, outsiderEmail, password);
const outsiderUid = outsiderCredential.user.uid;
await seedAdmin(adminUid);
await signOut(auth);

await expectDenied(
  getDoc(doc(firestore, "admins", adminUid)),
  "permission-denied",
  "Signed-out admin allow-list read",
);

await signInWithEmailAndPassword(auth, outsiderEmail, password);
await expectDenied(
  getDoc(doc(firestore, "admins", adminUid)),
  "permission-denied",
  "Non-admin read of another admin entry",
);
await expectDenied(
  setDoc(doc(firestore, "admins", outsiderUid), { role: "self-granted" }),
  "permission-denied",
  "Non-admin self-provisioning as admin",
);
const outsiderOwnEntry = await getDoc(doc(firestore, "admins", outsiderUid));
if (outsiderOwnEntry.exists()) {
  throw new Error("Non-admin own allow-list entry unexpectedly exists.");
}
await expectDenied(
  getDoc(firstRegistration.registration),
  "permission-denied",
  "Non-admin registration read",
);
await expectDenied(
  getDocs(collection(firestore, "registrations")),
  "permission-denied",
  "Non-admin registration list",
);
await expectDenied(
  updateDoc(firstRegistration.registration, {
    status: "under_review",
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: outsiderUid,
  }),
  "permission-denied",
  "Non-admin status update",
);
await expectDenied(
  deleteDoc(firstRegistration.registration),
  "permission-denied",
  "Non-admin registration deletion",
);
await signOut(auth);

await signInWithEmailAndPassword(auth, adminEmail, password);
const adminOwnEntry = await getDoc(doc(firestore, "admins", adminUid));
if (!adminOwnEntry.exists()) {
  throw new Error("Admin could not read its own allow-list entry.");
}
const adminRegistration = await getDoc(firstRegistration.registration);
if (!adminRegistration.exists()) {
  throw new Error("Admin could not read the registration.");
}
const adminRegistrations = await getDocs(collection(firestore, "registrations"));
if (adminRegistrations.size !== created) {
  throw new Error("Admin registration list did not contain all created registrations.");
}
await updateDoc(firstRegistration.registration, {
  status: "under_review",
  statusUpdatedAt: serverTimestamp(),
  statusUpdatedBy: adminUid,
});
const updatedRegistration = await getDoc(firstRegistration.registration);
if (
  updatedRegistration.data()?.status !== "under_review"
  || updatedRegistration.data()?.statusUpdatedBy !== adminUid
  || !updatedRegistration.data()?.statusUpdatedAt
) {
  throw new Error("Admin status update was not persisted correctly.");
}
await expectDenied(
  updateDoc(firstRegistration.registration, {
    status: "accepted",
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: outsiderUid,
  }),
  "permission-denied",
  "Admin status update with forged actor",
);
await expectDenied(
  updateDoc(firstRegistration.registration, {
    status: "accepted",
    statusUpdatedAt: new Date(0),
    statusUpdatedBy: adminUid,
  }),
  "permission-denied",
  "Admin status update with forged timestamp",
);
await expectDenied(
  updateDoc(firstRegistration.registration, {
    status: "approved",
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: adminUid,
  }),
  "permission-denied",
  "Admin status update with invalid status",
);
await expectDenied(
  updateDoc(firstRegistration.registration, {
    fullName: "TEST DATA - altered applicant",
    status: "accepted",
    statusUpdatedAt: serverTimestamp(),
    statusUpdatedBy: adminUid,
  }),
  "permission-denied",
  "Admin applicant information modification",
);
await expectDenied(
  deleteDoc(firstRegistration.registration),
  "permission-denied",
  "Admin registration deletion",
);
await expectDenied(
  updateDoc(doc(firestore, "admins", adminUid), { role: "elevated" }),
  "permission-denied",
  "Admin self-modification of allow-list entry",
);
await expectDenied(
  deleteDoc(doc(firestore, "admins", adminUid)),
  "permission-denied",
  "Admin self-deletion of allow-list entry",
);
await expectDenied(
  getDocs(collection(firestore, "admins")),
  "permission-denied",
  "Admin allow-list list",
);
await signOut(auth);

const draftEvent = doc(collection(firestore, "events"));
const publishedEvent = doc(collection(firestore, "events"));
const eventData = {
  title: "TEST DATA - Event",
  category: "Seminars",
  description: "TEST DATA ONLY",
  startsAt: Timestamp.fromDate(new Date("2030-01-01T10:00:00Z")),
  endsAt: null,
  venue: "TEST VENUE",
  onlineMeetingDetails: "",
  status: "draft",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
};
await expectDenied(
  setDoc(draftEvent, eventData),
  "permission-denied",
  "Public event creation",
);
await signInWithEmailAndPassword(auth, adminEmail, password);
await setDoc(draftEvent, eventData);
await setDoc(publishedEvent, { ...eventData, status: "published" });
await expectDenied(
  updateDoc(draftEvent, { title: "", updatedAt: serverTimestamp() }),
  "permission-denied",
  "Invalid event update",
);
await expectDenied(
  updateDoc(draftEvent, { title: "Forged time", updatedAt: Timestamp.fromMillis(0) }),
  "permission-denied",
  "Event update with forged timestamp",
);
await expectDenied(
  updateDoc(draftEvent, { unexpected: "field", updatedAt: serverTimestamp() }),
  "permission-denied",
  "Event update with an unapproved field",
);
const adminEventList = await getDocs(collection(firestore, "events"));
if (adminEventList.size !== 2) throw new Error("Admin event list is incomplete.");
await signOut(auth);

if (!(await getDoc(publishedEvent)).exists()) {
  throw new Error("Public published event read failed.");
}
await expectDenied(getDoc(draftEvent), "permission-denied", "Public draft event read");
await expectDenied(getDocs(collection(firestore, "events")), "permission-denied", "Public unfiltered event list");
const publicEvents = await getDocs(query(collection(firestore, "events"), where("status", "==", "published")));
if (publicEvents.size !== 1) throw new Error("Public published event query returned unexpected results.");
await expectDenied(deleteDoc(publishedEvent), "permission-denied", "Public event deletion");

await seedAdmin(outsiderUid);
await signInWithEmailAndPassword(auth, outsiderEmail, password);
await expectDenied(
  updateDoc(publishedEvent, { title: "Unauthorised", updatedAt: serverTimestamp() }),
  "permission-denied",
  "Non-admin event update",
);
await expectDenied(getDoc(draftEvent), "permission-denied", "Non-admin draft event read");
await signOut(auth);
await signInWithEmailAndPassword(auth, adminEmail, password);
await updateDoc(draftEvent, { status: "published", updatedAt: serverTimestamp() });
await deleteDoc(publishedEvent);
await signOut(auth);
if (!(await getDoc(draftEvent)).exists()) throw new Error("Published event is not publicly readable.");

console.log(
  `Firebase emulator rules passed: ${created} valid registrations created; registration and admin restrictions verified; event publication, draft privacy, administrator-only writes, validation and deletion verified.`,
);
const { deleteApp } = await import("firebase/app");
await deleteApp(firebaseApp);
