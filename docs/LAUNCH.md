# Launch runbook: Saturday 12 December 2026, 10:00 AM IST

The site goes live by itself at 10:00 AM. `LAUNCH_AT=2026-12-12T10:00:00+05:30` (in Vercel) opens the gate. Until then, dhaarvirealty.in shows the holding page with a countdown, which reads only from `LAUNCH_AT`.
Everything in production reaches `main` only through a pull request that the **client account** merges with **Create a merge commit**.

| When (IST) | Step | Who |
|---|---|---|
| Done, 10 Dec | Client approved the founder story and photo (b) | Client |
| Friday 11 Dec | Set `LAUNCH_AT` in Vercel (step 1), www redirect (step 2) | Client account |
| Friday 11 Dec, after step 1 | Merge PR #14, check the deploy (step 3) | Client account |
| Friday evening, or Saturday 8:00–9:00 AM | Final check with the preview key (step 4) | Us |
| Saturday 10:00 AM | Gate opens, then the after-launch steps (step 5) | Us + client account |

---

## 1. `LAUNCH_AT` in Vercel, before the PR #14 deploy

Set this in Vercel → **Settings** → **Environment Variables** → Production: `LAUNCH_AT` = `2026-12-12T10:00:00+05:30`. Keep `LAUNCH_PREVIEW_KEY` as it is.

`LAUNCH_AT` is read **at build time**, by both the /launching page and the gate (proxy). Set it **before** PR #14 is merged, so the merge deploy picks it up. If it changes after a deploy, redeploy without the build cache (step 5.4) or the old time stays live.

The founder decision is done: the client approved the story and photo (b) on 10 Dec, and the CLIENT REVIEW marker is removed in PR #14.

## 2. Vercel → Settings → Domains: www redirect (client account)

1. Vercel → the Dhaarvi Realty project → **Settings** → **Domains**.
2. `dhaarvirealty.in`: assigned to **Production**, status **Valid Configuration**.
3. `www.dhaarvirealty.in`: **Edit** → **Redirect to** `dhaarvirealty.in`, **308 Permanent Redirect** → **Save**.
4. Check from a terminal: `curl -sI https://www.dhaarvirealty.in/ | grep -iE "^HTTP|^location"` shows a 308, with `location: https://dhaarvirealty.in/`.

## 3. Friday: merge PR #14 (client account)

1. GitHub → `dhaarvirealty/dhaarvi-realty` → **Pull requests** → **#14 Launch SEO + WhatsApp button fix**.
2. Checks are green, and `LAUNCH_AT` from step 1 is set.
3. **Merge pull request** → choose **Create a merge commit** → **Confirm merge**. Don't squash or rebase.
4. Vercel → **Deployments**: the new Production deployment from `main` reaches **Ready**.
5. Before Saturday 10 AM, the real domain still shows the holding page, which is expected.
   - `curl -sI https://dhaarvirealty.in/ | grep -i x-launch-gate` shows `x-launch-gate: on`.
   - The page reads "Launching on 12 December 2026, 10:00 AM IST", with a countdown.

## 4. Friday evening or Saturday 8:00–9:00 AM: final check with the preview key

Open `https://dhaarvirealty.in/?preview=<LAUNCH_PREVIEW_KEY>`. The key is in Vercel → Settings → Environment Variables. This sets a cookie for 30 days and drops the key from the address bar.

Check each item at **phone size (390)** and **desktop (1440)**:

- [ ] **Home:**
  - hero slides change every 4s
  - search panel works
  - floating WhatsApp button hides over the enquiry form
- [ ] **About:** the founder block shows the approved story and photo (b).
- [ ] **Contact:** "Talk to our team" (no portrait, no personal name), WhatsApp and call links, form.
- [ ] **Properties:** filters work; Apartments and Villas in the nav.
- [ ] **One property** (e.g. `/properties/the-prestige-city`):
  - gallery
  - RERA numbers
  - info card and mobile bottom bar
- [ ] **Enquiry form:** validation messages. Don't send yet; the real test is at 10 AM.
- [ ] **WhatsApp:** tap it on a phone. It opens WhatsApp with the prefilled message to +91 95815 88858.
- [ ] **Launch time:** `LAUNCH_AT` in Vercel is exactly `2026-12-12T10:00:00+05:30`. The holding page (without the preview cookie, e.g. in a private window) shows the same date and time.
- [ ] **Email settings:** `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set for Production.
  - Without the Resend keys, the form can't email anyone.
  - Until the dhaarvirealty.in domain is verified in Resend, `ENQUIRY_FROM` must be Resend's test sender. That sender only delivers to the Resend account's own address, so `ENQUIRY_TO` must be that address for now.

## 5. Saturday 10:00 AM: launch

The gate opens by itself at 10:00 AM. In a private window, `https://dhaarvirealty.in/` shows the site, not the holding page.

1. **Test enquiry:** send one from Home with a real phone number and "TEST – launch check" in the message. Check that the email arrives in the enquiry inbox, including spam.
2. **WhatsApp:** tap the floating button on a phone and confirm the chat opens.
3. **Turn on indexing and analytics**, in Vercel → Settings → Environment Variables, Production:
   - `NEXT_PUBLIC_ALLOW_INDEXING` = `true`
   - `NEXT_PUBLIC_GA_ID` = the GA4 measurement ID (`G-…`)
4. **Redeploy without the build cache.** `NEXT_PUBLIC_*` values are fixed at build time, so a cached build or a rollback keeps the old values.
   1. **Deployments** → the current Production deployment → **⋮** → **Redeploy**.
   2. In **Redeploy to Production**, turn the existing **Build Cache** off.
   3. Click **Redeploy** and wait for **Ready**.
5. **robots.txt** allows crawling and shows the sitemap:
   ```
   curl -s https://dhaarvirealty.in/robots.txt
   # expect: Allow: /   Disallow: /launching   Disallow: /tokens
   #         Host: https://dhaarvirealty.in
   #         Sitemap: https://dhaarvirealty.in/sitemap.xml
   ```
   Also check that a page no longer carries `noindex`: `curl -s https://dhaarvirealty.in/ | grep -c 'noindex'` returns `0`.
6. **vercel.app still sends noindex:**
   ```
   curl -sI https://dhaarvi-realty.vercel.app/ | grep -i x-robots-tag
   # expect: x-robots-tag: noindex, nofollow
   ```
7. **Google Search Console:**
   1. **Add property** → **Domain** → `dhaarvirealty.in`.
   2. Add the TXT record it gives in GoDaddy DNS, then click **Verify**.
   3. **Sitemaps** → submit `https://dhaarvirealty.in/sitemap.xml`.
8. **GA4:** Realtime shows your own visit after a page load.

## 6. Rollback: if something breaks after launch

Use this when the live site is broken, for example a page erroring or the form failing. It restores the previous production deployment in seconds, with no code change. The client account does it.

1. Vercel → the Dhaarvi Realty project → **Overview**.
2. On the **Production Deployment** tile, click **Instant Rollback**. (Or go to **Deployments**, filter the branch to `main`, then **⋮** on the previous production row → **Instant Rollback**.)
3. Pick the previous production deployment and click **Continue**. Check the details, then click **Confirm Rollback**.
4. Open https://dhaarvirealty.in in a private window and confirm the old version is live.

Know before you use it:

- **Hobby plan:** it can only roll back to the immediately previous production deployment. Pro can pick any earlier production deployment (**Choose another deployment**).
- **Environment variables are not rolled back or re-read.** The old build keeps the values it was built with. If the problem came from an env change, fix the variable and redeploy (step 5.4) instead.
- **After a rollback, Vercel stops putting new deployments on the domain.** Merges into `main` still build, but they **won't go live** until you undo it.
- **To undo, once a fix is merged:**
  1. Go to **Overview** → **Manage** on the Production Deployment tile.
  2. Select the new, fixed deployment and click **Confirm**.
  3. This promotes it and turns automatic production deployments back on.
- **The fix itself goes the usual way:** dev → pull request → the client account merges with **Create a merge commit**. Never push to `main`.
- **If only indexing needs to stop:** set `NEXT_PUBLIC_ALLOW_INDEXING` back to anything but `true` and redeploy without the cache. No rollback is needed.

Source: Vercel docs, Instant Rollback and Promoting a deployment (read 10 Dec 2026).
