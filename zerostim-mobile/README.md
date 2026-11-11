# ZeroStim for iPhone

The iPhone app is a native shell (Capacitor 8) around the hosted ZeroStim site.
It adds what a website can't: Apple push notifications, haptic taps when chores
are checked, a splash screen, and an offline screen.

The site keeps doing all the work, so a fix shipped to the website reaches the app
right away, with no new App Store review. This folder is separate from `zerostim/`
and nothing here changes the live site.

| Setting | Value |
|---|---|
| App name | ZeroStim |
| Bundle ID | `com.cronin.zerostim` (change in `capacitor.config.ts` and Xcode before the first upload if you want another) |
| Devices | iPhone only, portrait |
| Minimum iOS | 15 |
| Site it loads | staging by default; set `ZEROSTIM_URL` for the App Store build |

## What you need

1. **A Mac with Xcode** (free from the Mac App Store). iPhone apps can only be built and uploaded from a Mac.
2. **An Apple Developer account**, $99 a year: https://developer.apple.com/programs/enroll/ . Enrol as an individual unless you want a company name on the listing (that needs a D-U-N-S number).
3. **Node.js 22** on the Mac.

## One-time setup on the Mac

```bash
git clone <this repo> && cd ISTE-Brand-Strategy/zerostim-mobile
npm install
npm run sync          # loads staging
npm run open          # opens Xcode
```

In Xcode, select the **App** target:

1. **Signing & Capabilities**: tick *Automatically manage signing* and pick your team.
2. Click **+ Capability** and add **Push Notifications** (the entitlements file is already there; this links it to your account).
3. Plug in your iPhone, pick it at the top, and press **Run**.

## Turn on push notifications

1. At https://developer.apple.com/account/resources/authkeys/list create a key with **Apple Push Notifications service (APNs)**. Download the `.p8` file (you only get one download) and note the **Key ID**.
2. Your **Team ID** is on https://developer.apple.com/account under Membership.
3. Add these to the Vercel project the app loads (staging first, then the live project once you're happy):
   - `APNS_KEY_ID`, `APNS_TEAM_ID`
   - `APNS_KEY`: the full text of the `.p8` file
   - `APNS_BUNDLE_ID`: `com.cronin.zerostim`
   - `APNS_SANDBOX`: `1` while you run the app straight from Xcode; remove it for TestFlight and the App Store
4. Redeploy, open the app, log in as a parent and tap **Turn on notifications** in Settings. You should get a test notification.

## Ship to TestFlight and the App Store

1. Point the app at the live site and sync:
   ```bash
   ZEROSTIM_URL=https://zerostim.vercel.app npm run sync
   ```
   Do this only after the live site has this branch's changes (native notifications and haptics).
2. In Xcode, bump **Version** (1.0, 1.1, …) or **Build** (1, 2, 3, …) for each upload.
3. Pick **Any iOS Device**, then **Product > Archive**, then **Distribute App > App Store Connect > Upload**.
4. In https://appstoreconnect.apple.com create the app (same bundle ID), and fill in the listing from `APP_STORE.md`.
5. The build appears under **TestFlight** after about 15 minutes. Add yourself and Becca as internal testers to try it.
6. When it's ready, add the build to the version, answer the questions in `APP_STORE.md`, and **Submit for Review**. Reviews usually take a day or two.

## Updating the icon or splash

Edit `assets/icon-only.png` (1024×1024, no transparency), `assets/splash.png` and `assets/splash-dark.png` (2732×2732), then:

```bash
npm run assets && npm run sync
```
