import "server-only";
import webpush from "web-push";
import { db } from "./db";
import { apnsConfigured, sendApns } from "./apns";

// Phone notifications for parents.
// - Web Push for browsers (on iPhone, once ZeroStim is added to the Home Screen).
// - Apple's push service (APNs) for the ZeroStim iPhone app. Those devices are
//   stored in the same table with an endpoint of "apns:<device token>".

export const vapidPublicKey = () => process.env.VAPID_PUBLIC_KEY ?? "";
export const pushConfigured = () => Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
export const APNS_PREFIX = "apns:";

let ready = false;
function setup() {
  if (ready || !pushConfigured()) return pushConfigured();
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:hello@zerostim.app", process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  ready = true;
  return true;
}

export type PushMessage = { title: string; body: string; url?: string; tag?: string };

/** Sends to every parent device in the family. Drops devices that have been revoked. */
export async function notifyFamily(familyId: string, msg: PushMessage): Promise<number> {
  const webReady = setup();
  if (!webReady && !apnsConfigured()) return 0;
  const subs = await db().listPushSubs(familyId);
  const native = subs.filter((s) => s.endpoint.startsWith(APNS_PREFIX));
  const web = subs.filter((s) => !s.endpoint.startsWith(APNS_PREFIX));
  let sent = 0;

  const webJobs = webReady
    ? web.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 60 * 60 * 12 });
          sent++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) await db().deletePushSub(s.endpoint);
          else console.error("push failed", code ?? e);
        }
      })
    : [];

  const nativeJob = (async () => {
    if (!apnsConfigured() || native.length === 0) return;
    const results = await sendApns(native.map((s) => s.endpoint.slice(APNS_PREFIX.length)), msg);
    for (const [token, r] of results) {
      if (r.ok) sent++;
      else if (r.gone) await db().deletePushSub(APNS_PREFIX + token);
      else console.error("apns failed", r.status, r.reason);
    }
  })();

  await Promise.all([...webJobs, nativeJob]);
  return sent;
}
