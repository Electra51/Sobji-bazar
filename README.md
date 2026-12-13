# Sobji Bazar

A grocery store frontend built with Next.js, TypeScript, Tailwind CSS, and
shadcn/ui-style components.

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file and point it at the backend API:

```bash
cp .env.example .env.local
```

Start the development server on [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

## Available Scripts

### `npm run dev`

Runs the Next.js development server with hot reload.

### `npm run build`

Creates an optimized production build in `.next`.

### `npm run start`

Serves the production build locally.

### `npm run typecheck`

Runs TypeScript without emitting files.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui-style primitives (Radix UI)
- lucide-react icons

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Backend API base URL |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | built-in fallback | Contact form |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | built-in fallback | Contact form |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | built-in fallback | Contact form |
