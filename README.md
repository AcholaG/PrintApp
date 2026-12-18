# Printopia app

The Android and iOS app for [Printopia](https://printopia.g2achola.workers.dev), built with Expo (SDK 58, Expo Router,
TypeScript). It talks to the Printopia server through its JSON API (`/api/v1`), documented in
[AcholaG/Print → docs/API.md](https://github.com/AcholaG/Print/blob/main/docs/API.md). The website, the API and the
database live in [AcholaG/Print](https://github.com/AcholaG/Print); this repository holds only the app.

## What it does today

- **Accounts:** sign in, sign up with the four account types (individual, company or institution, printing business,
  supplier), accept updated terms, reset password (by email), sign out. The token is kept in the phone's secure storage.
- **Discover:** priced printing services by category or search, with “from” prices.
- **Ordering:** choose the printer's options, size, pages or quantity; the price comes live from the server (the only
  source of prices); design upload or design request, samples, delivery options; place the order.
- **Orders:** as buyer or seller: totals, what's due, Paystack checkout (when online payment is on), recording a
  payment received directly, proofs, approve / changes / ready / dispatch / received, cancel, rating, timeline.
- **Jobs & tenders:** opportunities matched to your business, all open ones, your own requests; send or update a
  bid (suppliers can add a promotional price); owners compare bids and award.
- **Print on Demand:** your items, print files, every printer's price for a run and a proof copy, order either.
- **Messages** between organizations, and **push notifications** for the same events that are emailed.

Posting new print jobs and tenders, setting up Print on Demand items, profiles and seller settings are still done on
the website (the Account tab links to it).

## Running it

```bash
npm install
npx expo start
```

- Development builds talk to the **demo server** (fictional data); release builds to the live server. Override with
  `EXPO_PUBLIC_API_URL=https://… npx expo start` (see `src/lib/config.ts`).
- Expo Go runs everything except push notifications on Android: those need a development build
  (`npx eas-cli@latest build --profile development --platform android`).

Checks: `npx tsc --noEmit` and `npx expo lint`.

## Before the first store build

1. Create an Expo account and run `npx eas-cli@latest init` (adds `extra.eas.projectId` to `app.json`; push
   notifications need it).
2. Confirm the app id in `app.json` (`com.printopia.app` for Android and iOS). It can't be changed once the app is on
   Google Play.
3. `npx eas-cli@latest build --platform android` for a Play Store build; Google Play Console for testing tracks.

## Layout

- `src/app/`: screens (Expo Router). `(auth)` signed-out screens, `pending` terms or password step, `(app)/(tabs)` the
  five tabs, `(app)/service|order|opportunity|pod/[id]` detail screens, `(app)/messages`.
- `src/lib/`: API client (`api.ts`), sign-in state (`session.tsx`), push (`push.ts`), file picking (`files.ts`),
  server address (`config.ts`), API types (`types.ts`).
- `src/components/`: UI pieces (`ui.tsx`), delivery picker, logo. `src/constants/brand.ts`: Printopia colours.
