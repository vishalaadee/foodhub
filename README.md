# FoodHub

Search any dish and see every way people cook it, ranked by the people who actually made it. Cooks post recipes, sell dishes and ingredient kits, and earn Tadka points. Visitors can browse and search without an account. Liking, commenting, posting and ordering need Google sign-in.

It's a static site with no build step and no dependency on claude.ai. It installs on a phone as an app (PWA). Data and Google sign-in run on Firebase's free Spark plan. No credit card needed.

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell |
| `app.js` | All app logic |
| `styles.css` | Styles (light and dark) |
| `seed.json` | The 15 sample recipes |
| `config.js` | Your Firebase settings. **Edit this one.** |
| `firestore.rules` | Database security rules. Paste them into Firebase. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Makes the site installable and keeps the app shell available offline |
| `vercel.json` | Headers for Vercel |
| `tests/` | Browser tests that run against a mock Firebase |

## Run locally

```
python3 -m http.server 8000      # then open http://localhost:8000
```
Add `localhost` under Authentication → Settings → Authorized domains to test Google sign-in locally.

## Run the tests

```
pip install playwright && playwright install chromium
python3 tests/run.py             # set CHROME=/path/to/chrome to use an installed browser
```
The tests use a fake Firebase and also check the app's writes against the same rules shape as `firestore.rules`. They don't replace trying it once with your real project.

## One-time setup (about 10 minutes)

### 1. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Create a project**. Google Analytics is optional; you can turn it off.

### 2. Turn on Google sign-in
1. Open **Authentication** → **Get started**.
2. In **Sign-in method**, choose **Google**, switch it on, pick a support email and click **Save**.
3. In **Authentication → Settings → Authorized domains**, click **Add domain** and add your site, e.g. `foodhub-bay.vercel.app`. Add your custom domain too if you have one.

### 3. Create the database
1. Open **Firestore Database** → **Create database**.
2. Choose **production mode** and a region near your users, e.g. `asia-south1 (Mumbai)`. The region can't be changed later.
3. Open the **Rules** tab, replace everything with the contents of `firestore.rules`, and click **Publish**.

### 4. Connect the site
1. Open **Project settings** (gear icon) → **General** → **Your apps** → click the web icon `</>` → give it a name → **Register app**. You don't need Firebase Hosting.
2. Copy the values from the `firebaseConfig` it shows into `config.js` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
3. Redeploy. With Vercel CLI: `vercel --prod`. With GitHub: commit and push.

### 5. Make yourself the admin (optional, recommended)
1. Open your site, sign in with Google, and go to the **Me** tab. Copy your user ID from **Hub owner setup**.
2. Paste it into `adminUids` in `config.js`, e.g. `adminUids: ["Ab12Cd34Ef56"]`, and redeploy.
3. In `firestore.rules`, replace `PASTE_YOUR_USER_ID` with the same ID and publish the rules again.

Admins see a **Remove** button on every comment and recipe.

## What's public and what's private

- **Public:** recipes, kitchen names, Google display name and profile photo, likes, comments, ratings, follows. Anyone can read these. People write only their own.
- **Private:** orders (only the buyer and the cook), saved recipes (only you). Email addresses are never stored or shown.

## Good to know

- **Photos** are shrunk to about 100–600 KB and stored in Firestore. Cloud Storage for Firebase now needs the paid Blaze plan, so this keeps you on the free plan.
- **Free-plan limits:** Firestore's free tier has daily read and write quotas. Every visit reads all member and kitchen documents, which is fine for early testing with hundreds of users. Before a big launch, move to paged queries or the Blaze plan.
- **Payments:** orders are requests. The buyer pays the cook directly. There's no payment gateway yet.
- **Sample recipes:** 15 recipes from sample kitchens are built in, marked "Sample", with demo like and rating numbers. Set `showSamples: false` in `config.js` to hide them.
- **Sign-in popup blocked?** The app falls back to a full-page Google sign-in.
