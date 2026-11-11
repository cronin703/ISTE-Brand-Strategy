import type { CapacitorConfig } from "@capacitor/cli";

// The app is a native shell around the hosted ZeroStim site.
// ZEROSTIM_URL picks which site it loads. It defaults to staging so test
// builds never touch the family's live data. For the App Store build run:
//   ZEROSTIM_URL=https://zerostim.vercel.app npm run sync
const url = process.env.ZEROSTIM_URL || "https://zerostim-staging.vercel.app";

const config: CapacitorConfig = {
  appId: "com.cronin.zerostim",
  appName: "ZeroStim",
  webDir: "www",
  appendUserAgent: "ZeroStimApp/1",
  backgroundColor: "#fff0f2",
  server: {
    url,
    // Shown when the site can't load (no signal, server down).
    errorPath: "offline.html",
    allowNavigation: [new URL(url).host],
  },
  ios: {
    contentInset: "never", // the site already pads for the notch and home bar
    limitsNavigationsToAppBoundDomains: false,
    scheme: "ZeroStim",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      launchAutoHide: true,
      backgroundColor: "#fff0f2",
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
