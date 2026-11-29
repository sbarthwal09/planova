# Planova

Planova is an AI floor-plan visualization app. It turns a 2D floor plan into a photorealistic, top-down 3D architectural render, stores projects through Puter, and lets users compare and download the result.

This repository is a React Router 8 SPA (`ssr: false`) built with React 19, TypeScript, Vite, Tailwind CSS 4, Vitest, and the Puter JavaScript SDK.

## Features

- Puter sign-in/sign-out through `@heyputer/puter.js`.
- Drag-and-drop or file-picker image uploads, with a 10 MB limit.
- Private project history loaded from a Puter worker.
- Automatic AI rendering with Puter `txt2img` (`openai` / `gpt-image-2.6-flare`).
- Render progress UI, generation retry, and save retry.
- Before/after comparison with `react-compare-slider`.
- Client-side export of the generated image as JPG, WebP, or PNG.
- Static community example using `public/rendered.png`.
- Logged-out users can browse the marketing page and community example, but cannot upload or view private projects.

Sharing, pricing plans, free trials, newsletter subscriptions, and community ratings are not implemented; their UI is either disabled or explicitly marked as unavailable.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | React Router 8, SPA mode |
| UI | React 19, TypeScript, Tailwind CSS 4, Lucide icons |
| Build/test | Vite 8, Vitest 5, TypeScript 5 |
| Backend/services | Puter auth, KV, filesystem, hosting, workers, AI |
| Comparison slider | `react-compare-slider` |

## Requirements

- Node.js 24 is recommended; the Dockerfile uses `node:24-alpine`. React Router 8 requires at least Node 22.22, and Vitest 5 requires a compatible Node 22.22+, 24+, or 26+ release.
- npm.
- A Puter account with access to auth, KV, filesystem, hosting, workers, and AI image generation.
- A deployed Puter worker implementing the endpoints in `lib/puter.worker.js`.

## Setup

Install dependencies:

```bash
npm ci
```

Create or update `.env.local`:

```dotenv
VITE_PUTER_WORKER_URL=https://your-puter-worker.example
```

`VITE_PUTER_WORKER_URL` is read in `lib/constants.ts` and is required for project save, list, and get operations. Without it, those operations return `null` or an empty list and the upload flow cannot complete.

Because `VITE_*` variables are embedded into the client bundle by Vite, this value must be available at build time. Do not put secrets in it.

The repository currently tracks `.env.local`, while `.gitignore` only ignores `.env`. Replace the tracked worker URL with your own when forking or deploying, and avoid adding secret values to tracked env files.

## Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `react-router dev` | Start the development server with HMR |
| `npm run build` | `react-router build` | Produce production client and server output in `build/` |
| `npm start` | `react-router-serve ./build/server/index.js` | Serve a production build |
| `npm run typecheck` | `react-router typegen && tsc` | Generate route types and type-check the project |
| `npm test` | `vitest run` | Run the test suite |

There is no lint or format script configured.

Start the app:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Routes

Routes are declared in `app/routes.ts`.

| Route | File | Purpose |
| --- | --- | --- |
| `/` | `app/routes/home.tsx` | Landing page, product overview, upload UI, private projects, static community example, community section, footer |
| `/visualizer/:id` | `app/routes/visualizer.$id.tsx` | Loads a project, generates a render if needed, shows the render and before/after comparison, and exports the result |

The home route sets the document title to `Planova | AI Floor Plan Renderer`.

## Project structure

```text
app/
  root.tsx                       Root layout, auth state, outlet context, error boundary
  routes.ts                      Route configuration
  app.css                        Tailwind import, theme tokens, component styles
  routes/
    home.tsx                     Landing page and upload/project grid
    visualizer.$id.tsx           Render editor and comparison view
components/
  Navbar.tsx                     Branding, in-page links, auth controls
  upload.tsx                     File input, validation, progress, data URL conversion
  Product.tsx                    “How it works” section
  Community.tsx                  Static community use cases
  Footer.tsx                     Footer links and unavailable newsletter copy
  Pricing.tsx                    Illustrative pricing; imported but not currently mounted
  ui/Button.tsx                  Shared button wrapper
lib/
  ai.action.ts                   AI render request and image conversion
  constants.ts                   Env value, storage paths, timings, render prompt
  puter.action.ts                Auth and project API client wrappers
  puter.hosting.ts               Puter KV hosting config and image upload helpers
  puter.worker.js                Puter worker source for project APIs
  utils.ts                       URL, extension, blob, and canvas helpers
type.d.ts                        Global TypeScript types
public/
  rendered.png                   Static community example image
  favicon.ico                    Favicon asset
Dockerfile                       Multi-stage Node 24 container build
vite.config.ts                   Vite React Router and Tailwind plugins
vitest.config.ts                 Node test environment and test file patterns
tsconfig.json                    TypeScript configuration
```

## How it works

### Authentication

`app/root.tsx` owns the `AuthState` and exposes `authState`, `refreshAuth`, `signIn`, and `signOut` through React Router's outlet context. It refreshes auth on mount and whenever Puter reports an auth change. Sign-in and sign-out poll up to five times to confirm the expected state.

`components/Navbar.tsx` renders the auth controls, disables them while a transition is pending, and shows an inline error if the requested auth state is not confirmed.

### Upload and project creation

1. `components/upload.tsx` accepts an image, rejects non-images and files over 10 MB, and reads it as a data URL.
2. `handleUploadComplete` in `app/routes/home.tsx` creates a private `DesignItem` with an ID based on `Date.now()`, then calls `createProject`.
3. `createProject` in `lib/puter.action.ts` requires `VITE_PUTER_WORKER_URL`, uploads the source image through `lib/puter.hosting.ts`, and posts the sanitized project to the worker.
4. The app navigates to `/visualizer/:id`, passing `initialImage`, `initialRender`, and `name` as router location state.

### Rendering and visualization

`app/routes/visualizer.$id.tsx` first tries `getProjectById` from the worker and merges that with router location state as a fallback. If the project has no `renderedImage`, it calls `generate3DView` once per route load.

`generate3DView` in `lib/ai.action.ts` converts the source image to base64, calls Puter `txt2img` with the prompt in `lib/constants.ts`, converts the response to a data URL, and returns it as `renderedImage`. The route saves the updated project privately, displays it, and enables the comparison slider and export button.

Failures expose retry controls for generation and saving. Export fetches the current image, detects JPG/WebP/PNG from the blob type, and downloads it.

### Storage and hosting

- Hosting config is stored in Puter KV under `planova_hosting_config`.
- Worker project records use the `planova_project_` prefix.
- Legacy records using `planova:project:` are still read by list and get endpoints.
- Images are written under `planova/project/<projectId>/source.<ext>` and `planova/project/<projectId>/rendered.png`, then served from a generated `.puter.site` host.

## Worker API

The worker source is `lib/puter.worker.js`. It must be deployed separately to a Puter worker and configured through `VITE_PUTER_WORKER_URL`.

| Endpoint | Client helper | Worker behavior |
| --- | --- | --- |
| `POST /api/projects/save` | `createProject` | Requires an authenticated Puter user and a project with `id` and `sourceImage`; writes `planova_project_<id>` with `ownerId` and `updatedAt`; returns the saved project |
| `GET /api/projects/list` | `getProjects` | Lists new and legacy project keys, de-duplicates by ID preferring the new record, and sorts by timestamp descending |
| `GET /api/projects/get?id=<id>` | `getProjectById` | Reads `planova_project_<id>`, falls back to `planova:project:<id>`, and returns `{ project }` |

Unauthenticated list/get requests return HTTP 401. The worker currently ignores the submitted `visibility` value, and no share/unshare endpoint exists.


## Current limitations

- Sharing is not implemented; the visualizer's share button is permanently disabled.
- Uploaded projects are shown only as private cards; the single community card is a static example using `/rendered.png`.
- Pricing and trial copy in `components/Pricing.tsx` is illustrative, and that component is not currently mounted.
- Newsletter subscriptions and community achievements/ratings are explicitly unavailable.
- Route modules use React state and effects rather than React Router loaders or actions.
- No CI workflow or lint script is configured.
