# The Infinity Forum

The site is a React and Vite app hosted on GitHub Pages at https://infinityforum.club/. It runs independently of the original editor.

## Development

Use Node 22. Run `npm ci`, then `npm run dev`. Run `npm run build` to create the static site in `dist/`. Use `npm run preview` to inspect the production build.

The checked-in `.env` contains only the public client settings. By default, forms submit real data to the Infinity Forum database. Use a test project via `.env.local` or intercept requests when testing forms. Never use a database password or service key in a Vite variable or in the repository.

## Deployment

GitHub Actions tests the static site and publishes successful builds from `main`. The workflow copies the HTML entry point to route directories so direct visits and refreshes work. When adding a route, update the workflow's route list and `scripts/check-pages.mjs`. The browser checks use synthetic values and intercept submissions before they leave the test runner.

## Form submissions

The Supabase organization is **Infinity Forum** and its project is **Beyond**. Contact, membership and RSVP forms insert into `public.contact_submissions`. View submissions using the [Supabase table editor](https://supabase.com/dashboard/project/lwizmjvbkpslncvakovs/editor). Browser users may only insert form fields. Keep reads and changes restricted to trusted operators in the dashboard.

**Do not replay the historical migrations on the live project.** The scripts in `supabase/migrations/` describe an older environment. One drops and recreates the submissions table. Review the live schema and make a backup before preparing any new migration. The GitHub Pages workflow does not run SQL.

## Operational checks

Check the Pages deployment log, open the homepage and reload `/apply/`, `/rsvp/` and `/contact/`. Check the certificate and redirects on both bare and www hostnames. Keep the GoDaddy mail and domain verification records intact. If a code change fails, revert that change in GitHub and let the deployment workflow run again.
