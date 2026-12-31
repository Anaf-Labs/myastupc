# ASTU PC Tracker

A web-based laptop registration and gate tracking system for Adama Science and Technology University (ASTU). Each registered device gets a QR sticker. Guards can scan the sticker to identify the device and record its entry or exit, while students can manage their devices and review their activity.

## Features

- **Student portal:** View registered devices, rename devices, report a device lost, download its QR sticker, and check gate history.
- **Guard portal:** Scan device QR codes using a phone camera, view device and owner details, record entry and exit events, and review recent activity.
- **Admin portal:** Register students and devices, manage student and device records, and review gate activity.
- **Public lost-device lookup:** Scan a device sticker to view basic identification details and return instructions when the device is marked lost.
- **Printable QR stickers:** Generate a QR sticker for each device, with its roll number displayed beneath the code.
- **Role-based access:** Clerk handles sign-in, with access controlled for student, guard, and admin roles.

## Tech stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Authentication:** Clerk
- **Validation and security:** Zod, Helmet, HPP, and CORS

## Project structure

```text
client/   Next.js web application
server/   Express API, PostgreSQL access, and SQL migrations
Local setup
You need Node.js, npm, and a PostgreSQL database.
1. Install dependencies in both projects:
   cd client
   npm install
   cd ../server
   npm install
2. Create a server/.env file with the API settings required by the server: NODE_ENV, DATABASE_URL, FRONTEND, CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, and RESEND_API. The server uses port 3001 by default.
3. Create a client/.env file and configure the Clerk and API settings required by the frontend. Set NEXT_PUBLIC_FRONTEND_URL to the public frontend address before generating stickers, so their QR codes do not point to localhost.
4. From the server directory, apply the SQL migrations in src/migrations/ using the migration script. For example:
   npm run migration -- 001_users
   Apply the migration files in the required order, including the seed migration.
5. Start the API from server/:
   npm run dev
6. Start the frontend from client/:
   npm run dev
   Open http://localhost:3000.
Notes
- Clerk must be configured with the intended users and role metadata for student, guard, and admin access.
- Configure the lost-device return location for your campus before deployment.
- Use a public HTTPS frontend URL when generating QR stickers for real devices.
