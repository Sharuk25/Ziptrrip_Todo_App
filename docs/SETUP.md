# Setup Instructions

## Prerequisites

- Node.js (v18+)
- npm

## Folder Explanation

Due to the platform environment constraints (which utilize Vite + Express in a unified project structure), the application is organized as a full-stack monorepo:

- `src/`: Contains all React (Frontend) code.
  - `components/`: Reusable UI elements.
  - `pages/`: Route-level views.
  - `services/`: Axios API handlers.
- `server/`: Contains all Express (Backend) code.
  - `controllers/`: Route request handlers.
  - `data/`: File-based persistent storage location.
  - `models/`: TypeScript data schemas.
  - `routes/`: Express router definitions.
- `server.ts`: The unified entrypoint for both the API and serving the Vite development environment.

## Installation

Run the following in the root directory:

```bash
npm install
```

## Running Locally

Because this relies on a unified Express + Vite environment, run the combined development server:

```bash
npm run dev
```

This boots up the backend on port 3000, which handles `/api/*` requests and uses Vite Middleware to dynamically compile and serve the React application.

## Build

To build the application for production:

```bash
npm run build
```

This will bundle the React frontend into `dist/` and compile the `server.ts` file using esbuild, producing a standalone Node application.
