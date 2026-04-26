# SymX.AI Customer Onboarding Portal
## Deployment Guide — Zero Cost, Externally Accessible, Password Protected

---

## WHAT THIS STACK IS

| Layer | Tool | Cost |
|---|---|---|
| Frontend hosting | Netlify (free tier) | $0 |
| API key proxy | Netlify Edge Functions | $0 (included) |
| Anthropic AI | Claude Sonnet (pay-per-use) | ~$0.01–0.05 per submission |
| Slack alerts | Slack Incoming Webhooks | $0 |
| Password gate | Client-side env var | $0 |
| Version control | GitHub (free) | $0 |

Total monthly cost at 50 submissions: under $3.

---

## PREREQUISITES

- Node.js 20+ installed on your machine
- A GitHub account (free)
- A Netlify account (free — sign up at netlify.com with your GitHub login)
- An Anthropic API key (platform.anthropic.com → API Keys)
- A Slack workspace with admin access

---

## STEP 1 — GET THE CODE

Option A — GitHub (recommended):

```bash
# Create a new private repo on github.com, then:
git init
git remote add origin https://github.com/YOUR_ORG/symx-onboarding.git
git add .
git commit -m "initial commit"
git push -u origin main
```

Option B — Local only (deploy via Netlify CLI, no GitHub needed):
```bash
npm install -g netlify-cli
```

---

## STEP 2 — INSTALL DEPENDENCIES LOCALLY

```bash
cd symx-onboarding
npm install
```

---

## STEP 3 — CREATE YOUR LOCAL .env.local FILE

Copy the example:
```bash
cp .env.example .env.local
```

Fill in `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-api03-...      ← your Anthropic key (server-side only)
VITE_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T.../B.../...
VITE_ACCESS_PASSWORD=your-site-password  ← what customers type to enter
```

To test locally:
```bash
npm run dev
# Opens at http://localhost:3000
```

---

## STEP 4 — CREATE THE SLACK WEBHOOK

1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. Name: "SymX Onboarding" → select your workspace → Create
4. In the left sidebar: "Incoming Webhooks" → toggle ON
5. "Add New Webhook to Workspace" → select #onboarding-alerts channel (create it first if needed)
6. Copy the webhook URL — it looks like:
   `https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX`
7. Paste it as `VITE_SLACK_WEBHOOK_URL` in `.env.local` and in Netlify (Step 6)

---

## STEP 5 — DEPLOY TO NETLIFY

### Option A — Netlify + GitHub (recommended, auto-deploys on every push):

1. Go to app.netlify.com → "Add new site" → "Import an existing project"
2. Choose GitHub → authorize → select your `symx-onboarding` repo
3. Build settings (auto-detected, but verify):
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Click "Deploy site"
5. Your site gets a URL like: `https://amazing-curie-abc123.netlify.app`
6. Rename it: Site settings → Domain management → Options → Edit site name
   → Set to something like `symx-onboarding` → URL becomes `symx-onboarding.netlify.app`

### Option B — Netlify CLI (no GitHub required):

```bash
npm install -g netlify-cli
netlify login          # opens browser auth
netlify init           # creates new Netlify site
netlify build          # builds the app
netlify deploy --prod  # deploys to production
```

---

## STEP 6 — SET ENVIRONMENT VARIABLES IN NETLIFY

This is the most important step — these are your production secrets.

1. In Netlify dashboard → your site → Site configuration → Environment variables
2. Add each variable:

| Key | Value | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` | Server-side only — Edge Function reads this |
| `VITE_SLACK_WEBHOOK_URL` | `https://hooks.slack.com/...` | Exposed to browser but that's fine for webhooks |
| `VITE_ACCESS_PASSWORD` | `your-password` | Change from `symx2026` before going live |

3. After adding variables: Deploys → "Trigger deploy" → "Deploy site"

---

## STEP 7 — TEST THE FULL FLOW

1. Open your Netlify URL
2. Enter your password → you should see the onboarding form
3. Fill in a few fields: company name, select 2-3 products, add 1 vehicle
4. Click "Submit & Generate Intelligence"
5. Watch the AI brief appear in Section 12
6. Check #onboarding-alerts in Slack — notification should arrive within seconds

If Slack doesn't fire:
- Verify `VITE_SLACK_WEBHOOK_URL` is set in Netlify env vars
- Trigger a redeploy after setting it
- Check Netlify function logs: Netlify dashboard → Functions tab

If AI brief fails:
- Check Netlify dashboard → Functions → Edge Functions → anthropic-proxy → logs
- Most common cause: `ANTHROPIC_API_KEY` not set or invalid

---

## STEP 8 — CHANGE THE PASSWORD

To change the access password:
1. Netlify dashboard → Environment variables → `VITE_ACCESS_PASSWORD` → edit
2. Set new value
3. Trigger redeploy

For a customer-specific URL with a unique password:
- Create a second Netlify site from the same repo
- Set a different `VITE_ACCESS_PASSWORD` per site
- Give each customer their own URL + password

---

## STEP 9 — CUSTOM DOMAIN (optional, still free)

If SymX has a domain (e.g. `symx.ai`):

1. Netlify → Domain management → Add custom domain
2. Add: `onboarding.symx.ai`
3. In your DNS provider (Route53, Cloudflare, etc.), add a CNAME:
   - Name: `onboarding`
   - Target: `your-netlify-site.netlify.app`
4. Netlify automatically provisions an SSL certificate (Let's Encrypt) — free

Result: `https://onboarding.symx.ai` — live, HTTPS, password-gated.

---

## ONGOING OPERATIONS

**To update the app** (change questions, add sections, update password):
```bash
# Make your changes, then:
git add . && git commit -m "update" && git push
# Netlify auto-deploys in ~60 seconds
```

**To change the Slack channel**: edit the webhook in Slack admin and update `VITE_SLACK_WEBHOOK_URL` in Netlify

**To rotate the password**: update `VITE_ACCESS_PASSWORD` in Netlify env vars → redeploy

**Anthropic API costs**: at ~1,500 tokens per brief generation, Claude Sonnet costs ~$0.005 per submission. 100 submissions/month = ~$0.50.

---

## SECURITY NOTES

- `ANTHROPIC_API_KEY` is server-side only — the Netlify Edge Function reads it via `Deno.env.get()`. The browser never sees it.
- `VITE_SLACK_WEBHOOK_URL` is technically visible in the browser bundle, but Slack webhooks are POST-only and rate-limited, so this is standard practice and acceptable.
- `VITE_ACCESS_PASSWORD` is in the browser bundle — it prevents casual access, not determined attackers. For higher security, use Netlify Identity or Cloudflare Access (still free).
- Form data is saved to `localStorage` (browser only) — no database, nothing SymX-side stores it until Claude generates the brief.

---

## TROUBLESHOOTING

| Symptom | Cause | Fix |
|---|---|---|
| White screen after password | React build error | Check Netlify deploy logs → Functions tab |
| AI brief spinner forever | API key missing or wrong | Check Edge Function logs in Netlify |
| Slack not firing | Webhook URL not in env vars | Add to Netlify env → redeploy |
| "Incorrect access code" on correct password | Env var not deployed yet | Trigger redeploy after setting env var |
| CSV import ignores data | Header row format wrong | Use template: `make,model,serial,asset_id,...` |

---

## FILE STRUCTURE REFERENCE

```
symx-onboarding/
├── index.html                          ← entry HTML
├── vite.config.js                      ← build config
├── netlify.toml                        ← Netlify build + routing
├── package.json
├── .env.example                        ← template — copy to .env.local
├── .gitignore                          ← excludes .env.local, node_modules, dist
├── src/
│   ├── main.jsx                        ← React root
│   ├── Gate.jsx                        ← password gate
│   └── App.jsx                         ← full onboarding app (all sections)
└── netlify/
    └── edge-functions/
        └── anthropic-proxy.js          ← server-side API key proxy
```
