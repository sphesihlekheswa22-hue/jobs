# Local Services Finder

A production-ready MVP marketplace for finding local service providers. The app
is built with Next.js, Firebase Authentication, Firestore, Tailwind CSS, and the
Google Maps JavaScript API.

## Features

- Email/password signup and login with `customer` and `provider` roles.
- Firestore-backed user profiles with name, role, location, phone, profile
  image, WhatsApp-ready phone, and admin-controlled `verified` badge support.
- Provider dashboard to create, edit, and delete service listings.
- Searchable homepage with category/location filters and map markers for
  listings that include coordinates.
- Public provider profiles with listings, average rating, reviews, and direct
  phone/WhatsApp contact actions.
- Customer review flow with 1-5 star ratings and comments.
- Responsive Tailwind UI prepared for Vercel deployment.

## Project structure

```text
app/
  dashboard/page.tsx       Provider/customer dashboard
  login/page.tsx           Email/password login
  page.tsx                 Search/discovery homepage
  providers/[id]/page.tsx  Public provider profile and reviews
  signup/page.tsx          Role-aware signup
components/
  ListingCard.tsx          Reusable listing summary card
  ListingForm.tsx          Provider listing create/edit form
  MapView.tsx              Google Maps listing markers
  NavBar.tsx               Main navigation
  ReviewForm.tsx           Customer review form
context/AuthContext.tsx    Firebase Auth session/profile provider
lib/
  firebase.ts              Firebase client initialization
  services.ts              Firestore CRUD helpers
  utils.ts                 Formatting and option helpers
types/index.ts             Shared TypeScript domain types
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in values from your Firebase and
Google Cloud projects:

```bash
cp .env.example .env.local
```

Required variables:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
```

The app builds without local env values so CI/Vercel preview builds can compile,
but Firebase and Maps features require real values at runtime.

## Firebase setup

1. Create a Firebase project.
2. Enable **Authentication > Sign-in method > Email/Password**.
3. Create a Firestore database.
4. Add a Web App in Firebase project settings and copy the config values into
   `.env.local`.
5. Store provider verification by setting `profiles/{uid}.verified` to `true`
   from the Firebase console or a trusted admin workflow.

Suggested starter Firestore rules for development:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }

    match /profiles/{userId} {
      allow read: if true;
      allow create: if signedIn() && request.auth.uid == userId;
      allow update: if signedIn() && request.auth.uid == userId;
    }

    match /listings/{listingId} {
      allow read: if true;
      allow create: if signedIn() && request.resource.data.providerId == request.auth.uid;
      allow update, delete: if signedIn() && resource.data.providerId == request.auth.uid;
    }

    match /reviews/{reviewId} {
      allow read: if true;
      allow create: if signedIn() && request.resource.data.customerId == request.auth.uid;
    }
  }
}
```

For production, enforce field schemas and keep `verified` updates restricted to
admin-only server-side code.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run lint
npm run build
```

## Deployment on Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Add every variable from `.env.example` under **Project Settings >
   Environment Variables**.
4. Deploy with the default Next.js settings.
5. In Google Cloud Console, restrict the Maps API key to your Vercel domains.
6. In Firebase Authentication, add your Vercel production/preview domains to
   **Authorized domains**.

## Notes for MVP data

- Listing map pins appear when providers enter latitude and longitude on the
  dashboard listing form.
- WhatsApp buttons use the provider/listing phone value with non-digits removed.
- Customer "past interactions" is intentionally a placeholder section for the
  MVP and can later connect to bookings, saved providers, or messages.
