# LEARNIX — Upgrade and app distribution notes

## What changed in this upgrade

- Refreshed the colour system to a warm off-white / lavender / coral / teal direction, with a matching dark theme.
- Added an expanded curriculum generator with **70+ additional lessons in each of the five course categories**: Python, HTML, JavaScript, C#, and C++.
- Added three playable practice modes: Logic Sprint, Predict the Output, and Debug Detective.
- Added a web app manifest and app identity metadata.
- Added initial Capacitor (iOS/Android) and Electron (Windows) packaging scaffolds.
- Preserved the existing Next.js app, lesson reader, progress system, coding arcade, playground, and API routes.

## Important: what is and is not ready

This ZIP is an upgraded **source project**, not a published app and not a finished store submission. The project still needs to be installed, configured, tested, deployed, and packaged.

The existing app uses Next.js server features and API routes. It is therefore configured to have the native apps connect to a securely hosted LEARNIX deployment. The user's laptop does not need to run the production server or database.

A remote web wrapper alone may not satisfy Apple App Review's minimum-functionality requirements. Before submitting to the App Store, add and test meaningful native capabilities (for example, offline lesson downloads, native notifications, and robust app lifecycle handling) and verify current store guidelines.

## 1. Cloud deployment

1. Choose a cloud host that supports the current Next.js version and server routes.
2. Configure the required production environment variables for the existing database and services.
3. Provision a managed cloud PostgreSQL database if the current database setup requires one.
4. Deploy the project over HTTPS.
5. Test sign-in/preferences, progress, quizzes, game scoring, and code execution on the deployed URL.

Do not put database passwords or private API keys in client-side environment variables.

## 2. Windows desktop build

Requirements: Windows build machine, Node.js LTS, and the project dependencies.

```bash
npm install
set LEARNIX_WEB_URL=https://YOUR-DEPLOYED-LEARNIX-DOMAIN
npm run desktop:dist
```

The installer is written to `release/` by electron-builder. Replace the example URL with the actual HTTPS deployment URL. Test on a clean Windows account and verify links, login, updates, keyboard navigation, and window resizing.

For Microsoft Store distribution, create and validate the appropriate MSIX package and submit it through Partner Center. The included NSIS installer is not itself a Microsoft Store submission package.

## 3. Android build

Requirements: Android Studio, Android SDK, Java toolchain, and a deployed HTTPS LEARNIX URL.

```bash
npm install
# PowerShell:
$env:LEARNIX_WEB_URL = "https://YOUR-DEPLOYED-LEARNIX-DOMAIN"
npx cap add android
npx cap sync android
npx cap open android
```

Build and test an Android App Bundle (AAB) in Android Studio for Google Play. APKs are useful for local testing, but Google Play production releases normally use an AAB. Configure signing securely; never commit signing keys or passwords.

## 4. iOS build

Requirements: a Mac with a supported Xcode version, Apple Developer account, signing certificates, and provisioning.

```bash
npm install
# Set LEARNIX_WEB_URL to the deployed HTTPS app URL in the build environment.
npx cap add ios
npx cap sync ios
npx cap open ios
```

Build and test using Xcode, configure signing and capabilities, then upload through the current Apple distribution workflow. A Windows PC alone cannot produce the final signed iOS App Store build.

## 5. Before any store submission

- Replace all sample branding and URLs with final production values.
- Add a real privacy policy and terms of service that accurately describe data collection.
- Verify account deletion and data export requirements where applicable.
- Add native offline learning and other useful platform-specific functionality.
- Test on real iPhones, iPads, Android devices, and supported Windows versions.
- Audit accessibility, security, network failures, and performance.
- Ensure all code-execution workloads run in an isolated, resource-limited service, not in the main web server.
- Complete store screenshots, descriptions, age ratings, privacy disclosures, signing, and review.
- Do not claim store publication until each store approves the app.

## Curriculum note

The new expansion lessons are generated from curated topic outlines and include explanations, example starter code, a practice challenge, hints, and a knowledge check. They are a broad curriculum expansion, but they should receive subject-matter review and language editing before being marketed as a fully authored professional course.
