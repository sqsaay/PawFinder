# PawFinder

PawFinder helps neighbors share reports about missing pets, animals they've spotted, and pets in temporary care. Visitors can look for reports in their area. Signed-in users can publish reports and talk privately with the people involved.

## Team

- Samantha Ayeleth Salazar Quevedo
- Marco Sandoval
- Diego Andrés Granados
- Leonardo Nahuel Salvatierra

## Run locally

1. Install Node.js 22 or newer and run `npm ci`.
2. Set `DATABASE_URL` in `.env.local` to the team PawFinder Neon database URL. Use an isolated development database for any write tests. Apply the database schema approved by the team for the branch you're running.
3. On a branch with the Auth.js integration, set `AUTH_SECRET` in `.env.local` to a locally generated random secret.
4. Run `npm run dev` and open http://localhost:3000. Run `npm run build` to check the production build.

## Deploy

Import the repository into Vercel and select `main` for production. Set `DATABASE_URL` and `AUTH_SECRET` separately for Production and Preview, then redeploy. Set `PAWFINDER_GEOCODER_URL` if the deployment uses a configured geocoding service. Keep environment values out of Git.

## API

- `GET /api/reports` lists public reports. `POST /api/reports` creates a report for the signed-in account.
- `/api/reports/[id]` serves report details and supports owner-only updates and deletion on the authenticated API.
- `/api/conversations` lists a signed-in account's conversations and starts conversations from reports.
- `/api/conversations/[id]/messages` lists and sends private messages for conversation participants.
- `GET /api/me/account` loads the signed-in account; `PATCH /api/me/account` updates only its display name and preferred city.
- `/api-doc` serves the interactive API documentation. See [the project specification](docs/pawfinder-spec.md) and [the data model](docs/data-model.md) for more context.

## Known gaps

The report form supports all three categories and a selected public map point. Photo upload still needs a storage integration. Messaging and report creation require the team's Auth.js integration and the PawFinder database in the deployed environment.
