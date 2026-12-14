---
title: DnyanAI Education Agent
emoji: 🎓
colorFrom: blue
colorTo: indigo
sdk: static
app_build_command: npm install && npm run build
app_file: build/index.html
pinned: false
---

# DnyanAI Education Agent

React.js frontend UI for the DnyanAI Student Agentic Counsellor.

This application provides an AI-powered student counselling interface.

## Local authentication API

The signup and login forms use the Express API in `backend/`, which stores user
profiles and passwords in PostgreSQL. To use Neon locally:

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `DATABASE_URL` to the Neon pooled connection string for the
   MedicalBillingSystem project and replace `JWT_SECRET` with a random secret
   of at least 32 characters. Keep this file private; never put the database
   connection string in React environment variables or commit it.
3. From the project root, run `npm install` and `npm --prefix backend install`.
4. Start the API with `npm run start:backend`.
5. In another terminal, start React with `npm start`.

The API validates the existing `public.users` table on startup and does not
create tables. Signup stores selected agent IDs as a comma-separated string in
`allowed_agents`, matching the existing rows; passwords are stored as plain text
in `password`. Existing bcrypt-hash accounts will need their password reset or
updated to plain text before they can sign in. Plain-text password storage is
unsafe for real user accounts. Login sessions use an HTTP-only cookie, not
LocalStorage.
title: Dnyanai Website Frontend Updated
emoji: 🌖
colorFrom: indigo
colorTo: indigo
sdk: docker
pinned: false
---

Check out the configuration reference at https://huggingface.co/docs/hub/spaces-config-reference