# Padya Manjari — Digital Poetry Showcase & Separate Admin Portal

## Folder Structure

- `padya-manjari/` — Public Poetry Showcase (Splash Screen + Hardcover Landing + 3D Curl Open Book Reader)
- `padya-manjari-admin/` — Separate Admin Portal (Firebase Auth + Create, Update, Delete poems in any language)
- `firebase/firestore.rules` — Firestore Security Rules (Public read, Admin-only write)

## 1. Firebase Setup (One-Time)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project** (e.g., `padya-manjari`).
2. **Enable Firestore Database**:
   - Go to **Build -> Firestore Database -> Create database**.
   - Start in production mode, then open the **Rules** tab and paste the contents of `firebase/firestore.rules` and click **Publish**.
3. **Enable Admin Authentication**:
   - Go to **Build -> Authentication -> Get started**.
   - Under **Sign-in method**, enable **Email/Password**.
   - Go to the **Users** tab and click **Add user** to create your Admin email and password.
   - *(Optional)* Disable public sign-ups in Authentication settings if desired, since the Admin Portal only exposes sign-in.
4. **Add Your Firebase Config**:
   - Go to **Project Settings (gear icon) -> General -> Your apps -> Web (`</>`)** and register a web app.
   - Copy the `firebaseConfig` object and paste it into both:
     - `padya-manjari/js/firebase-config.js`
     - `padya-manjari-admin/js/firebase-config.js`

## 2. Separate Deployment

Because `padya-manjari` and `padya-manjari-admin` are completely independent folders:

- **Deploy the Public Showcase (`padya-manjari/`)** to your main domain (e.g. Firebase Hosting, Vercel, Netlify, or Cloudflare Pages).
- **Deploy the Admin Portal (`padya-manjari-admin/`)** separately to your private/admin URL (e.g. a separate Vercel/Netlify/Firebase Hosting site).

## 3. Local Preview

Serve either folder with any static HTTP server (ES modules require HTTP rather than `file://`), for example:

```powershell
npx serve d:\varalakshmi\padya-manjari
npx serve d:\varalakshmi\padya-manjari-admin
```
