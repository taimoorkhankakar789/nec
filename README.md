# Riverside Family Clinic website

A Next.js app with a React frontend and API routes for the backend. It deploys to Vercel with no extra configuration.

## What's inside

```
app/
  layout.js               Fonts, metadata, HTML shell
  page.js                 Home page (hero, services, doctors, hours, booking, contact)
  globals.css             Styles and light/dark theme tokens
  api/
    appointments/route.js POST: validates and saves booking requests
    services/route.js     GET: clinic info, services, doctors, hours as JSON
    health/route.js       GET: health check for uptime monitors
components/
  BookingForm.js          Client-side booking form
lib/
  clinic.js               All clinic content. Edit this file to change text.
  hours.js                Live open/closed status and closed-day checks (clinic time zone)
  validate.js             Server-side validation for booking requests
```

## 1. Run locally

Requires Node.js 18.18 or newer.

```bash
npm install
cp .env.example .env.local   # optional; leave values blank to log bookings to the console
npm run dev
```

Open http://localhost:3000.

## 2. Change the clinic details

Edit `lib/clinic.js`. It holds the name, phone, address, hours, services, doctors, and visit reasons. The page and the API both read from this file.

## 3. Decide where booking requests go

Requests are validated on the server, then:

- **If `BOOKING_WEBHOOK_URL` is set:** each request is sent as JSON to that URL. Set `BOOKING_WEBHOOK_SECRET` too if you want the receiver to check a shared secret in the `x-webhook-secret` header.
- **If it is not set:** in development (`npm run dev`) requests are logged to the console. In production the API returns `503` and the form asks the visitor to call, so patient details never land in hosting logs and no booking is silently lost.

Easy webhook options:

- **Google Sheets:** create a Google Apps Script web app that appends the JSON to a sheet, deploy it, and paste the URL.
- **Zapier or Make:** create a "Catch Hook" trigger and send requests to email, WhatsApp, or a CRM.
- **Your own backend:** any endpoint that accepts a JSON POST.

The API returns `502` if the webhook fails, so the form tells the visitor to call the clinic instead of losing the request silently.

## 4. Deploy to Vercel

### Option A: From GitHub (recommended)

1. Create a GitHub repository and push this folder to it.
2. Go to https://vercel.com/new and import the repository.
3. Vercel detects Next.js automatically. Leave the build settings as they are.
4. Under **Environment Variables**, add `BOOKING_WEBHOOK_URL` (and `BOOKING_WEBHOOK_SECRET` if used).
5. Click **Deploy**.

Every push to the main branch redeploys automatically.

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel          # first time: link or create the project
vercel env add BOOKING_WEBHOOK_URL production
vercel --prod
```

## 5. Check it works

- `https://YOUR-SITE.vercel.app/api/health` should return `{"ok":true,...}`.
- `https://YOUR-SITE.vercel.app/api/services` should return the clinic data.
- Submit the booking form. You should see a confirmation message, and the request should arrive at your webhook.

## Notes

- The honeypot field in the form catches most bots without showing a CAPTCHA. Add a CAPTCHA or rate limiting if you see spam.
- Opening times live in `schedule` in `lib/clinic.js` (used for the live "Open now" card and to reject bookings on closed days). Keep the display `hours` table in step with it.
- Run `npm test` to check the hours and booking rules.
- Replace the placeholder phone, address, and doctor names before going live.
