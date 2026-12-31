# Menuora

A web app where cafe and restaurant owners create and manage their digital menu.

> **Status:** in development. The owner dashboard works. The public menu page, dashboard home page and admin panel are not built yet.

## Features

- **Accounts:** email and password sign up and login, followed by a short onboarding.
- **Categories:** add, edit, delete, search, filter, and switch between active and inactive.
- **Products:** images, regular and discount prices, badges, and switches for active status and "Today's special".
- **Cafe profile:** logo, cover image, contact details, location, and Facebook, Instagram and TikTok links.
- **Image storage:** the browser uploads images directly to Amazon S3, and CloudFront serves them.

## Tech stack

| Part | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Authentication | Better Auth |
| UI | Tailwind CSS 4, shadcn/ui, TanStack Table |
| Forms and validation | React Hook Form, Zod |
| Images | Amazon S3, CloudFront |

## Getting started

### What you need

- Node.js 20.9 or newer
- A PostgreSQL database
- An S3 bucket with a CloudFront distribution in front of it

### 1. Install the packages

```bash
npm install
```

### 2. Create a `.env` file

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/menuora

# Authentication
BETTER_AUTH_SECRET=        # a long random string, e.g. from: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000

# API (the app's own address)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Images
AWS_REGION=
AWS_ACCESS_KEY=
AWS_SECRECT_KEY=           # spelled this way in the code
S3_BUCKET_NAME=
NEXT_PUBLIC_CLOUDFRONT_URL=https://your-distribution.cloudfront.net/uploads/
```

`NEXT_PUBLIC_CLOUDFRONT_URL` must end with `/uploads/`.

### 3. Set up the database

```bash
npx drizzle-kit migrate
```

### 4. Set up the S3 bucket

- **CORS:** allow `PUT` requests with the `Content-Type` header from the app's address, e.g. `http://localhost:3000`.
- **Permissions:** the AWS user needs to read, add and delete objects in `uploads/` and `tmp/`.
- **Clean-up (recommended):** add a lifecycle rule that deletes files in `tmp/` after 1 day. Do not add one for `uploads/`, because the live images are stored there.

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:3000/signup](http://localhost:3000/signup) and create an account.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check the TypeScript types |
| `npm run db:generate` | Create a migration after changing `db/schema` |
| `npx drizzle-kit migrate` | Apply migrations to the database |
| `npm run db:push` | Push the schema directly, without a migration |
| `npm run db:studio` | Browse the database in Drizzle Studio |

There are no automated tests yet.

## Project structure

```
app/
  (frontend)/     public pages (placeholder)
  admin/          admin panel (not built yet)
  api/            API routes
  dashboard/      owner dashboard: category, product, profile
  login/ signup/ onboarding/
components/       shared components (shadcn/ui in components/ui)
db/schema/        database tables and relations
drizzle/          database migrations
hooks/ lib/ types/ utils/
proxy.ts          redirects for login, onboarding and admin pages
```

Each dashboard section has a `page.tsx`, a `data/` folder that reads from the database, and a `_components/` folder with its UI and Zod validation.

## How images are saved

**Products:** when the user clicks Save, the app gets a signed upload URL, the browser uploads the image to `uploads/` in S3, and the product is saved with the image key.

**Profile:** the image is uploaded to `tmp/` when the user selects it, then copied to `uploads/` when the profile is saved.

The database stores only the image key. The full address is `NEXT_PUBLIC_CLOUDFRONT_URL` followed by that key.

For code conventions and more detail, see [CLAUDE.md](CLAUDE.md).
