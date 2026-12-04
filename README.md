# PoultryBook web app (Tailwind CSS + Vite, one HTML + JS file per page)

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # outputs dist/

**Deploy (Vercel):** import the repo, Framework = Vite. If the project sits in a sub-folder (for example `poultrybook-ui`), set Root Directory to that folder. `vercel.json` gives clean URLs (/login) and forwards /api to the server.

## Backend
Server: https://poultrybook-api-k12i.onrender.com (all endpoints start with /api/v1).
`js/api.js` is the only file that talks to the server and `js/config.js` holds the address. The app calls `/api/v1/...` on its own address; Vercel (`vercel.json`) and the dev server (`vite.config.js`) forward it to the server, so there are no CORS problems.
`VITE_API_URL=mock` (in a `.env` file) switches to built-in demo data. `API-STATUS.md` lists what is connected and what the server still needs.

## Pages
Onboarding: index, welcome, signup, login, reset, farm, flock.
App (5-tab bottom bar: Overview, Flocks, Daily Log, Finance, Team): overview, flocks, flock-detail, flock-new, vaccination, vaccine-reminder, daily-log, finance, sales-entry, expense-entry, export-report, attendants, add-attendant, roles, role-form, alerts, activity.
Settings: settings, change-password, security, account, edit-profile.
Shared: css/app.css (Tailwind + theme), js/ui.js (helpers + bottom bar), js/api.js, js/money.js, js/vax.js.

## Installable on phones
The site is a PWA: open it on a phone and choose "Install app" / "Add to Home Screen". Visited pages work offline, and daily logs saved offline sync when the connection returns.
