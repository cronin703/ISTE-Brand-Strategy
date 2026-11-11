"use client";

// Small bridge to the ZeroStim iPhone app (Capacitor). The app loads this site
// and injects window.Capacitor, so nothing here is bundled from Capacitor.
// In a normal browser every function is a no-op.

type Listener = { remove: () => Promise<void> };
type PushPlugin = {
  checkPermissions(): Promise<{ receive: "prompt" | "prompt-with-rationale" | "granted" | "denied" }>;
  requestPermissions(): Promise<{ receive: "prompt" | "prompt-with-rationale" | "granted" | "denied" }>;
  register(): Promise<void>;
  unregister?(): Promise<void>;
  addListener(event: "registration", cb: (t: { value: string }) => void): Promise<Listener>;
  addListener(event: "registrationError", cb: (e: { error: string }) => void): Promise<Listener>;
  addListener(event: "pushNotificationActionPerformed", cb: (a: { notification: { data?: { url?: string } } }) => void): Promise<Listener>;
};
type Cap = {
  isNativePlatform?: () => boolean;
  Plugins?: {
    PushNotifications?: PushPlugin;
    Haptics?: { impact(o: { style: "LIGHT" | "MEDIUM" | "HEAVY" }): Promise<void>; notification(o: { type: "SUCCESS" | "WARNING" | "ERROR" }): Promise<void> };
  };
};

const cap = (): Cap | undefined => (typeof window === "undefined" ? undefined : (window as unknown as { Capacitor?: Cap }).Capacitor);

/** True inside the ZeroStim iPhone app. */
export function isNativeApp(): boolean {
  return Boolean(cap()?.isNativePlatform?.());
}

export function nativePush(): PushPlugin | undefined {
  return isNativeApp() ? cap()?.Plugins?.PushNotifications : undefined;
}

/** Ask Apple for this phone's device token. Resolves with the token, or throws. */
export async function registerNativePush(): Promise<string> {
  const push = nativePush();
  if (!push) throw new Error("not native");
  return new Promise<string>((resolve, reject) => {
    const handles: Listener[] = [];
    const done = () => handles.forEach((h) => h.remove());
    const timer = setTimeout(() => { done(); reject(new Error("timeout")); }, 15_000);
    Promise.all([
      push.addListener("registration", (t) => { clearTimeout(timer); done(); resolve(t.value); }),
      push.addListener("registrationError", (e) => { clearTimeout(timer); done(); reject(new Error(e.error)); }),
    ]).then((h) => { handles.push(...h); return push.register(); }).catch(reject);
  });
}

/** Opens the right page when a parent taps a notification. Call once per page load. */
export function handleNotificationTaps(): void {
  nativePush()?.addListener("pushNotificationActionPerformed", (a) => {
    const url = a.notification?.data?.url;
    if (url && url.startsWith("/")) window.location.href = url;
  });
}

/** A light tap on the phone when a chore is checked. Does nothing in browsers. */
export function haptic(kind: "tap" | "success" = "tap"): void {
  const h = isNativeApp() ? cap()?.Plugins?.Haptics : undefined;
  if (!h) return;
  (kind === "success" ? h.notification({ type: "SUCCESS" }) : h.impact({ style: "LIGHT" })).catch(() => {});
}
