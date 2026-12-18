# Printopia Mobile

Android and iOS app for Printopia’s printing marketplace. The existing site and backend live in [AcholaG/Print](https://github.com/AcholaG/Print).

## Local development

Use Node 22 LTS or later and npm.

```sh
npm ci
npm start
```

Use the Expo development server to open the app. Run `npm run android`, `npm run ios`, or `npm run web` to select a platform. An iOS simulator requires macOS.

```sh
npm run typecheck
npm run lint
npx expo export --platform all
```

## Foundation

- Expo Router screens in `src/app` cover Discover, Print Jobs, Corporate Jobs, and account previews.
- `src/marketplace.ts` holds the sample marketplace records and account destinations. The app uses fixture data and has no mobile session or live marketplace requests.
- `app.json` contains development identifiers for Android and iOS. Confirm ownership of these identifiers before store registration.

The integration boundary is the existing Printopia backend. Mobile login and marketplace reads need an API and mobile session contract there. Keep role and procurement permissions on the backend when wiring native screens. Suppliers and printers can arrange couriers externally.
