# Bump — first-time setup

Bump uses:
- **Auth.js** for Google sign-in
- **Upstash Redis** for per-user data storage

Both need one-time credentials. Total setup time: ~10 minutes.

---

## 1. Google OAuth

### Create the OAuth client

1. Open <https://console.cloud.google.com/> and pick (or create) a project.
2. Left nav → **APIs & Services → OAuth consent screen**
   - User Type: **External** → Create
   - App name: **Bump**, User support email: your email, Developer email: your email → Save & Continue
   - Scopes: click **Add or Remove Scopes**, tick `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` → Update → Save & Continue
   - Test users: **Add users** → enter the Google account you'll sign in with → Save & Continue
3. Left nav → **APIs & Services → Credentials**
   - **Create Credentials → OAuth client ID**
   - Application type: **Web application**
   - Name: **Bump (local)**
   - Authorized redirect URIs → **Add URI**:
     ```
     http://localhost:3000/api/auth/callback/google
     ```
     (Add your production URL later if you deploy: `https://your-domain/api/auth/callback/google`)
   - Create.
4. Copy **Client ID** and **Client secret** — you'll paste them into `.env.local`.

### Generate an auth secret

```bash
openssl rand -base64 32
```

Copy the output — it's your `AUTH_SECRET`.

---

## 2. Upstash Redis

1. Sign in at <https://console.upstash.com/> (GitHub or Google login).
2. **Create Database** → give it a name (e.g. `bump`) → pick a region close to you → Free tier is fine.
3. Once created, open the database → scroll to **REST API**.
4. Copy the values for `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

---

## 3. Put it all in `.env.local`

At the project root:

```bash
cp .env.example .env.local
```

Then fill in:

```
AUTH_SECRET=<paste openssl output>
AUTH_GOOGLE_ID=<paste Google client id>
AUTH_GOOGLE_SECRET=<paste Google client secret>

UPSTASH_REDIS_REST_URL=<paste from Upstash>
UPSTASH_REDIS_REST_TOKEN=<paste from Upstash>
```

`.env.local` is git-ignored — safe to keep secrets in it.

---

## 4. Run

```bash
npm run dev
```

Open <http://localhost:3000>. You should be bounced to `/signin` → **Continue with Google** → back to the empty board, now signed in.

Add someone, refresh — the data is in your Upstash instance, keyed to your Google account's subject ID (`sub`). Sign in with a different Google account and you'll see an empty board (data is fully isolated per user).

---

## Data layout in Redis

For each signed-in user `uid` (Google `sub`):

| Purpose | Redis key | Type |
| --- | --- | --- |
| Everyone this user follows up with | `bump:{uid}:people` | Hash: `personId → JSON` |
| Follow-up log per person | `bump:{uid}:person:{personId}:followups` | Sorted set: score = timestamp ms |

Delete a person → `HDEL` from the people hash + `DEL` the followups sorted set (one pipelined call). Sign out doesn't touch data; signing back in gives you the same view.

---

## Deploying (later)

- Push to GitHub (done).
- Vercel → Import project → set the same 5 env vars → Deploy.
- Add `https://<vercel-domain>/api/auth/callback/google` to the Google OAuth client's authorized redirect URIs.
- Publish the OAuth consent screen if you want anyone to sign in (otherwise only test users can).
