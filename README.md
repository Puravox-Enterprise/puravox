# Puravox

Puravox is a modern full-stack web application for a software development company. It combines a polished public marketing site with secure internal dashboards for managing leads, projects, revenue, and users.

## Tech Stack

- Framework: Next.js 15 with the App Router
- Language: TypeScript
- UI: React 18 + Tailwind CSS
- Authentication: Firebase Authentication
- Database: Supabase (Postgres-backed)
- Hosting: Vercel
- Linting: ESLint
- Fonts: Space Grotesk and Inter via next/font

## Key Features

- Public marketing pages for services, about, privacy, terms, and home
- Lead capture form that stores submissions in Supabase
- Firebase-based login experience for customers and admins
- Admin dashboard for managing leads, projects, revenue, and users
- User dashboard with project-level views and account access

## Project Structure

```text
puravox/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── about/
│   │   │   ├── privacy/
│   │   │   ├── services/
│   │   │   ├── terms/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── leads/
│   │   │   ├── projects/
│   │   │   ├── revenue/
│   │   │   └── users/
│   │   ├── api/
│   │   │   └── leads/
│   │   ├── login/
│   │   ├── user/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── opengraph-image.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── admin/
│   │   ├── Footer.tsx
│   │   ├── LeadCaptureForm.tsx
│   │   ├── Navbar.tsx
│   │   └── ServiceCard.tsx
│   ├── lib/
│   │   ├── firebase.ts
│   │   ├── supabase.ts
│   │   └── types.ts
│   └── middleware.ts
├── package.json
├── next.config.ts
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```


## Authentication and Data Flow

- Firebase handles user sign-in and session state.
- Supabase stores business data such as leads, projects, revenue entries, and user metadata.
- The app uses Firebase UID values to link users to their Supabase records.

## Deployment

This project is designed for deployment on Vercel.

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Add the environment variables from `.env.local` in the Vercel dashboard.
4. Deploy.

## Notes

- The public and admin areas are organized through the Next.js App Router.
- The admin experience is built around dedicated pages in the `src/app/admin` section.
- The UI styling is centralized in Tailwind and shared components under `src/components`.

# Puravox
