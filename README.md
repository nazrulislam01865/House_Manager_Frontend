# Rentora - Connected Admin Web

The redesigned admin frontend retains the existing HouseLedger API contract, Next.js 16.4.5, React 19.3 and TypeScript. Business records are loaded and saved through the existing NestJS `/api/v1` API and PostgreSQL. There is no browser demo store or reset button.

## Run locally

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `API_ORIGIN` in `.env.local` to the existing backend origin, without `/api/v1`. For local development the default is `http://127.0.0.1:4000`. For the deployed backend, use `https://housemanager-umber.vercel.app`. Open `http://localhost:3000` and sign in with the existing administrator credentials.

## Validation before deployment

```bash
npm run typecheck
npm run lint
npm run build
```

Keep the existing Vercel `API_ORIGIN` environment variable and backend configuration. This visual update does not require database migrations or demo data. Do not expose database credentials in the frontend.

See [SETUP_AND_CONNECTION.md](./SETUP_AND_CONNECTION.md) for the original backend connection and identity workflows, and [docs/RENTORA_REDESIGN.md](./docs/RENTORA_REDESIGN.md) for implementation details and the verification limitations.
