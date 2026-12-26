# Deployment guide
The web demo is fully static (HTML + ES modules, no build step, no server
data), so any static host works. The settlement file never leaves the device.

## Option A — GitHub Pages (free)
1. Push this repo to GitHub.
2. Settings → Pages → Source: Deploy from a branch → `main` / root.
3. Site goes live at `https://<user>.github.io/<repo>/`.
Note: Pages serves the whole repo publicly — keep real settlement files and
secrets out of the repo (`.gitignore` covers local outputs).

## Option B — Netlify / Vercel (free tier)
Import the repo, no build command, publish directory = repo root.
Add a custom domain later only from revenue.

## Before going live (checklist)
- [ ] CI green on `main` (Node 20 + 22)
- [ ] Sample data still labelled synthetic everywhere it appears
- [ ] Contract defaults reviewed per outlet (commission %, GST %, packaging)
- [ ] No real customer/restaurant data, tokens or personal identity in repo
- [ ] Licence chosen (see LICENSE note) before making the repo public
- [ ] Waitlist/booking form tested end-to-end on a phone
- [ ] HTTPS on (default on Pages/Netlify/Vercel)
