# Campus Event Registration & Check-In

A web application for **GDGC MSIT** that helps students register for a campus event and gives organizers a real-time view of attendee check-ins.

The app is configured for the **Cloud & AI Builders Sprint**, scheduled for **Monday, December 28, 2026 at 2:00 PM** at **J.C. Bose Auditorium, MSIT**.

## Features

### Student experience

- Sign in with a Google account using Firebase Authentication.
- Register once with a name, roll number, and branch. The account email is taken from Google Sign-In.
- View a personal digital event pass with registration details and live attendance status (`Registered` or `Checked In`).
- Sign out when finished.

### Organizer experience

- Organizer access is granted to verified Google accounts that have been added to the Firestore `organizers` collection.
- View attendee passes and live totals for registered, checked-in, and pending attendees.
- Search attendee details and filter the list by check-in status.
- Mark an attendee as checked in; the update is reflected in real time.

### Event landing page

The landing page introduces the event and displays its date, venue, overview, and agenda:

- **2:00 PM** — Check-In & Networking
- **2:30 PM** — Lightning Keynote: Modern Serverless & AI Workflows
- **3:00 PM** — Guided Build Sprint (Teams or Solo)
- **4:45 PM** — Live Demo Showcase & Closing Notes

## Tech stack

- **HTML** — application structure and event content.
- **JavaScript ES modules** — sign-in, registration, pass rendering, organizer dashboard, and live updates.
- **Firebase Authentication** — Google sign-in.
- **Cloud Firestore** — student registration data, organizer access records, and real-time status updates.
- **Firebase Hosting** — static website hosting.
- **Tailwind CSS CDN** — utility-based styling.
- **Google Fonts and Material Symbols** — typography and interface icons.

Firebase's modular JavaScript SDK is loaded from Google's CDN. The project does not require a local npm build step.

## How it works

1. A student signs in with Google.
2. The app checks Firestore for a student record keyed by the student's Firebase Authentication UID.
3. If no record exists, the student can submit the registration form. Otherwise, the app displays the existing pass.
4. The student's pass listens for Firestore changes so its status stays current.
5. An organizer account can read the attendee collection, search and filter passes, and update a registered attendee's status to `checked_in`.
6. Firestore security rules restrict access: students can read their own pass, while verified organizers can view attendee records and perform check-ins. Organizer records are managed by an administrator.

## Repository structure

```text
.
├── index.html                 # Redirects visitors to the application
├── firebase.json              # Firebase Hosting and Firestore configuration
├── firestore.rules            # Firestore access and data validation rules
├── firestore.indexes.json     # Firestore index configuration
└── public/
    ├── index.html             # Event landing page and application interface
    ├── app.js                 # Firebase authentication and application logic
    └── 404.html               # Firebase Hosting not-found page
```

## Setup and deployment

### Prerequisites

- A Firebase project with **Authentication**, **Cloud Firestore**, and **Firebase Hosting** enabled.
- The Firebase CLI installed and authenticated (`firebase login`).
- Google sign-in enabled as a provider in Firebase Authentication.

### Configure Firebase

The client Firebase configuration is defined in `public/app.js`. Use the configuration for your Firebase project if deploying a separate instance.

1. In Firebase Authentication settings, enable the Google provider and add the deployed domain to the authorized domains.
2. Create the Firestore database.
3. Add a document in the `organizers` collection for each organizer, using the organizer's verified Google email address as the document ID. Organizer documents are managed in the Firebase console; client-side writes are denied by the security rules.
4. Review `firestore.rules` and deploy the rules before making the application available.

### Deploy

From the project directory, select or configure the Firebase project for the CLI, then deploy the Hosting site and Firestore rules:

```bash
firebase use --add
firebase deploy --only hosting,firestore:rules
```

The Firebase Hosting configuration serves files from `public/`.

## Firestore data model

- `students/{uid}` — one registration per Firebase Authentication UID. Stores the student's name, roll number, branch, email, status, and creation timestamp. Organizer check-ins add a `checkedInAt` timestamp.
- `organizers/{email}` — organizer allowlist, keyed by verified Google email. Create and manage these records in the Firebase console.

The rules validate registration fields and restrict check-in updates to organizers. Review `firestore.rules` before changing the data model or access policy.

## Notes

- This repository contains the app source and Firebase configuration; it does not include a server-side application.
- The Firebase web configuration used by a browser app is not a substitute for access control. Firestore security rules enforce the authorization and validation policies.
- Keep organizer access limited to trusted accounts, and test the rules and sign-in configuration in your Firebase project before sharing the deployed site.
