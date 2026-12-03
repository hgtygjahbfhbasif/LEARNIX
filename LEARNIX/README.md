# LEARNIX

LEARNIX is a programming-learning platform built with Next.js, React, and TypeScript. It includes Python, HTML, JavaScript, C#, and C++ courses, lesson challenges, quizzes, progress tracking, a playground, and coding games.

## Run locally for development

1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local` and configure `DATABASE_URL` for a PostgreSQL database.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run dev`.

The development server is for development only. Production should use a managed cloud host and managed database.

## Native app preparation

- Android/iOS: Capacitor configuration is included. See [APP_DISTRIBUTION.md](./APP_DISTRIBUTION.md).
- Windows: Electron configuration is included. See [APP_DISTRIBUTION.md](./APP_DISTRIBUTION.md).

The native shells connect to a deployed HTTPS LEARNIX service. The ZIP does not contain signed store-ready binaries, store approvals, or a hosted production backend.
