# Firebase registration setup

The registration form writes to the `registrations` Firestore collection. Route-required supporting documents are uploaded to Cloud Storage before the Firestore document is written.
After Firestore confirms the write, the form displays `GCI-` followed by the document ID as the application reference. The document ID is visible in the Firebase Console and can be used to find the application.

## Enable and deploy

1. In Firebase Console for `green-centre-website`, create a Cloud Firestore database and enable the configured Cloud Storage bucket.
2. Before accepting registrations, deploy the checked-in Firestore and Storage rules from the repository root using an authenticated Firebase CLI:

   ```sh
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,storage
   ```

   `.firebaserc` selects the project. Review the target project before deploying.
3. Ensure the six `NEXT_PUBLIC_FIREBASE_*` settings from `.env.example` are present in the local `.env.local` and in the deployment environment.

## Local rules test

Run the local emulators and the test data script; this uses clearly labeled fake data and does not write to the live project:

```sh
npx firebase-tools emulators:exec --only firestore,storage,auth --project green-centre-website "node --experimental-strip-types scripts/test-firebase-registration.mjs"
```

The script checks valid programme routes, rejects invalid registrations, and confirms that public and non-admin registration access is denied. It also tests administrator reads and status updates, forged actors and timestamps, applicant edits, client-side deletions, and protection of the administrator allow-list.

## Administrator dashboard access

The admin portal has its own layout, with sign-in at `/admin/login` and the dashboard at `/admin/dashboard`. Access uses Firebase Authentication (Email/Password), the configured administrator email, and the `admins` Firestore collection:

1. Enable Email/Password in Firebase Console → Authentication → Sign-in method.
2. Create the administrator user in Authentication (do not enable public sign-up).
3. Copy the user's UID and create a document `admins/{UID}` in Firestore with a `role` field (for example `owner`). Create it only from the Console or Admin SDK; the rules block client writes.
4. Deploy the rules. Until the `admins` rule is deployed, the dashboard reports that access is not authorised.

The Admissions section lists Firebase registrations in real time, supports searching by name or application reference and filtering by programme or submission date, and allows an authorised administrator to update the application status. Document downloads and status history are not yet available.

Firebase Events management is staged behind `NEXT_PUBLIC_FIREBASE_EVENTS_ENABLED`, which defaults to `false`. The Events rules in `firestore.rules` are a local proposal and must be reviewed and approved before deployment. After deployment, set the flag to `true` in the deployment environment and rebuild to switch both Events Management and the public Events page to Firebase. Until then, the public page continues to use the existing Supabase endpoint. Flyer uploads and downloads, dashboard overview figures, and event action history are not yet implemented for Firebase.

The portal checks the configured administrator email in addition to the allow-list. Firestore rules authorize any UID provisioned in the `admins` collection, so only the intended administrator UID should be provisioned there. The legacy Supabase administration pages and APIs remain separate and retain their existing Supabase authentication.

## Verify a live registration

After enabling Firestore and Storage and deploying the rules, submit an explicitly fake applicant through the registration page (for example, name `TEST DATA - Firebase verification` and an `.invalid` email address). In Firebase Console, open **Firestore Database → Data → registrations** and confirm the test document and its `submittedAt` timestamp. Remove only that clearly identified test document from the Console after verification.

Public clients can create validated registrations but cannot read, update, or delete registration documents. Allow-listed administrators can read registrations and update only the approved status fields; client-side deletes remain denied. Storage uploads are create-only and limited by file type and size; downloads and other operations are denied. These rules do not prevent spam or prove that uploaded documents are genuine. Monitor usage and consider additional abuse protection before launch.

The form checks that its Firebase project ID is `green-centre-website`. If submission fails, it displays the error code and records the Firebase error code, message and submission stage in the browser console. Do not include applicant information or Firebase configuration values when sharing diagnostics. A successful emulator test does not establish that the same rules are deployed to the live project; inspect the live rules and verify a live test write separately.

Uploads happen before the Firestore write, so an interrupted or rejected submission may leave an orphaned file in Storage. Review and remove orphaned files through an authorized administrative process. The existing Supabase administration tools do not display Firebase registrations.
