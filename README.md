# Case Management System

A high-performance case management, search, and reporting platform built with the latest technologies.

## Tech Stack
- Frontend: Next.js 15 (App Router, Server Components), React, Tailwind CSS, Shadcn UI
- Backend: Next.js Server Actions + API API Routes
- Database & ORM: Prisma connected to Supabase PostgreSQL
- Data File Handling: xlsx, exceljs, pdf-lib

## Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables Configuration**
   Rename `.env.example` to `.env` (already done by default) and fill in your Supabase details:
   - Create a free project on [Supabase.com](https://supabase.com/).
   - Go to Project Settings -> Database -> Connection String.
   - For `DATABASE_URL` (connection pooling), use your pooler string (ends with `6543/postgres?pgbouncer=true`).
   - For `DIRECT_URL` (used for Prisma migrations), use your direct DB URI (ends with `5432/postgres`).

3. **Database Migration**
   Once your `.env` contains the valid credentials, push your schema to Supabase:
   ```bash
   npx prisma db push
   # Alternatively: npx prisma migrate dev
   ```

4. **Generate Prisma Client**
   Run the following to construct the types locally:
   ```bash
   npx prisma generate
   ```

5. **Run the Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to view the application locally.

## Deploying to Vercel

1. Push your repository to GitHub using the instructions below.
2. Sign in to [Vercel](https://vercel.com/) and Select 'Add New Project'.
3. Import your GitHub repository.
4. **Environment Variables on Vercel**: 
   - Add `DATABASE_URL` and `DIRECT_URL` matching your Supabase values.
5. In the Build and Output settings, the default `next build` is correct. The `postinstall` script in package.json will automatically run `prisma generate` upon deployment if you add `"postinstall": "prisma generate"` to package.json, otherwise ensure the build command is `npx prisma generate && next build`.
6. Click **Deploy**.

## Push to GitHub

To commit code and push this code cleanly to GitHub:
```bash
git init
git add .
git commit -m "Initial commit: Case Management System"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```
