# Raya Interactive Experience

Independent React + TypeScript + Vite application for the Raya interactive kiosk.

## Local setup

1. Install Node.js (LTS) and npm.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and enter credentials from the new Supabase project.
4. Run `npm run dev`.

## Project areas

- `src/features/home`: kiosk home experience
- `src/features/game`: the home card opens the existing game at `https://raya-nuts-game.vercel.app/`
- `src/features/catalog`: embedded original 2026 product catalogue PDF
- `src/features/survey`: visitor survey
- `src/features/social`: social links and QR codes
- `src/features/admin`: administration
- `src/engine`: reusable Mahjong engine retained for future use
- `src/lib/supabase`: client for this project's independent Supabase instance
- `public/catalogues/catalogue-rayanuts-2026.pdf`: original product catalogue, copied unchanged
- `public/assets`: brand, product, game, social, and campaign media

Keep these credentials isolated from the existing game.

## Administration and visitor feedback

- Open the administration screen at `/#/admin`.
- Visitor survey responses are stored in `public.survey_responses`; only emails in `private.admin_emails` can read them.
- Public visitors can submit answers but cannot read or change stored responses.
- Sign in with an administrator account created in Supabase Auth. Add its verified email to `private.admin_emails` using the Supabase SQL editor.
- The admin screen supports search, rating filters, a summary, and CSV export.

## Tests and styling

- Run `npm test` to execute the Mahjong engine tests.
- Tailwind CSS 3 is configured through `tailwind.config.js` and `postcss.config.js`.

