# Chat Widget — Setup Guide

## 0. Keys
Never paste a key into a file. Keys belong only in environment variables.
If a key was ever committed, revoke it at openrouter.ai.

## 1. Why this needs two separate places
- **GitHub Pages** (your current portfolio host) only serves static files —
  it cannot run server code or keep your API key secret.
- **Vercel** (free) can run the small `chat.js` backend and keep your key
  hidden from visitors.

So: the *site* stays on GitHub Pages, and the *API* moves to Vercel.

## 2. Deploy the API on Vercel
1. Create a new, separate GitHub repo (e.g. `abdalrhman-chat-api`).
2. Inside it, create a folder named exactly `api` and put `chat.js` inside it
   (path should be `api/chat.js`).
3. Push that repo to GitHub.
4. Go to vercel.com → sign in with GitHub → "Add New Project" → import that repo.
5. Click Deploy (no configuration needed — Vercel detects `/api` automatically).

## 3. Add your API key in Vercel (not in the code)
1. In your new Vercel project → Settings → Environment Variables.
2. Add a variable:
   - Name: `OPENROUTER_API_KEY`
   - Value: your new key from step 0
3. Redeploy the project once (Deployments tab → ⋯ → Redeploy) so the
   variable takes effect.

## 4. Get your live API URL
After deployment, Vercel gives you a URL like:
`https://abdalrhman-chat-api.vercel.app`

Your chat endpoint is that URL + `/api/chat`, for example:
`https://abdalrhman-chat-api.vercel.app/api/chat`

## 5. Widget
`build.js` adds the widget to the home page. Change `CHAT_API` there if the URL changes.
