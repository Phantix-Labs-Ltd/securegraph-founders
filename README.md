# SecureGraph founders round

The site at [founders.securegraph.io](https://founders.securegraph.io). Ten startups get a free, guided security test. A founder can also ask for a free quick scan of their own domain.

It is a static site with no database and no dependencies. A small build (`node build.mjs`, Node 20 or later) writes the site to `dist/`.

## Pages

- `/` is the page to share. Founders see a plan for their startup, ask for a quick scan and apply on WhatsApp.
- `/make` creates a private link for each accepted startup, and a message for the ones you can't take.
- `/startup` shows a private page. Without a link's details, it shows an example.
- `/tested/<id>` is a startup's public badge page. `/tested/<id>-share` is its share kit.
- `/free-pentest/confirmed` and `/free-pentest/failed` are where the link in the quick scan email ends.

Every link that leaves this site opens in a new tab. `build.mjs` marks the fixed links and `plans.js` handles the ones that scripts fill in. The one exception is the automatic move from `/free-pentest/confirmed` to the sign-up page, because browsers block tabs that open without a click.

On desktop, a card with Apply on WhatsApp and Run a free pentest stays on screen from the top of the page to the footer. It uses the same form, so an incomplete one takes the founder back to the field that is missing.

## Settings

- `config.js` holds the WhatsApp number, booking link, site address, number of places and the quick scan switch. Everything in it is public.
- `plans.js` holds the wording for every plan.
- `badges.json` lists the startups that passed. `/make` writes the entry for you. Delete an entry to withdraw a badge. A badge page mentions the bot swarm test only when the entry has `"swarm": true`.

Private links carry the startup's name and stage in the link itself. Anyone with the link can open it, so never put findings there.

## Quick scan

1. A founder adds their domain and confirms that they can approve a test of it. The scan form opens under the Apply button, so it never stands between a founder and WhatsApp.
2. They enter a work email at the same domain and pass the Cloudflare Turnstile check.
3. The page sends the request to `/api/v1/funnel/test-pentest`. `vercel.json` passes that and four other public routes to the SecureGraph API. No other API route is reachable through this site.
4. SecureGraph emails a link. The scan joins the queue only after the founder opens it. The queue runs twice a day, and the report arrives by email.

The checks in `scan.js` only give quick feedback. The API enforces every rule again, including one scan for each domain.

For the emailed links to end on this site, set `FUNNEL_PUBLIC_BASE_URL=https://founders.securegraph.io` on the API after this site is live.

The Turnstile check works only on `securegraph.io` and its subdomains, so you can't send a scan from localhost or a Vercel preview address.

## Applications

When a founder taps "Apply on WhatsApp", the page also posts the same answers to `/api/v1/funnel/founders`. They appear in the staff portal under Demos, with the source "founders-round", even if the message is never sent.

## Turning applicants into users

The goal is that every founder who comes here ends up using SecureGraph.

**After the quick scan.** `/free-pentest/confirmed` opens the console sign-up page after six seconds. The API adds the confirmed email to the address after `#email=`, and the sign-up page fills it in. The report email carries the same link. The part after `#` is never sent to a server.

**The ten.** They work with the team in person. Their private page never sends them to a sign-up form. It offers a conversation about what comes next.

**Everyone else.** They are pointed to the free pentest in the console: after they tap Apply, when the round is full (`open: false`), on the scan confirmation page, in the questions, and in the "Not in this round" message on `/make`.

## Deploy

1. In Vercel, import this repository and choose "Other" as the framework. `vercel.json` sets the rest.
2. Add the domain `founders.securegraph.io`, then create the DNS record that Vercel shows you in Cloudflare. Set it to "DNS only".
